import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { decryptText } from "../lib/secretText";
import { fakeProviders, GOOGLE_KEY, GOOGLE_SECRETS, saveKeys, SAVED_KEYS, writes } from "./fakeProviders";
import { memberWith } from "./roles";
import { makeToken, ORGANISATION_ID, send } from "./testApp";

const KEY = "EAABsecretMetaKeyOfTheAgency123";
const SAVE = "POST /rest/v1/dc_organisation_keys";
const token = await makeToken();
const signedInAs = (role) => ({ "/rest/v1/dc_profiles": [200, { team_members: role && memberWith("m1", role) }] });
const ADMIN = signedInAs("Admin");

let answers;
const call = async (method, body) => {
  const answer = await send(method, "/organisation/keys", { token, body });
  answers.push(answer.body);
  return [answer.statusCode, answer.json()];
};
const put = (body) => call("PUT", body);

beforeEach(() => {
  answers = [];
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  // No key may ever be in an answer or a log line
  const text = answers.join("") + JSON.stringify(console.error.mock.calls);
  for (const secret of [KEY, ...GOOGLE_SECRETS]) expect(text).not.toContain(secret);
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

test("both addresses need a login", async () => {
  const calls = fakeProviders();
  for (const method of ["GET", "PUT"]) expect((await send(method, "/organisation/keys")).statusCode).toBe(401);
  expect(calls.supabase).toHaveLength(0);
});

test.each([["Manager"], [null]])("the role %s neither sees nor changes them", async (role) => {
  const calls = fakeProviders({ supabase: signedInAs(role) });
  const refused = [403, { error: "Only an admin can see or change the keys." }];
  expect(await call("GET")).toEqual(refused);
  expect(await put({ meta_key: KEY })).toEqual(refused);
  expect(calls.supabase.some(({ path }) => path.includes("dc_organisation_keys"))).toBe(false);
});

describe("which keys are saved", () => {
  test.each([
    ["both", () => saveKeys(KEY, GOOGLE_KEY), true, true],
    ["one", () => saveKeys(null, GOOGLE_KEY), false, true],
    ["none yet", () => [200, []], false, false],
  ])("%s", async (_name, saved, has_meta_key, has_google_ads_key) => {
    vi.stubEnv("ORGANISATION_KEYS_SECRET", "ab".repeat(32));
    fakeProviders({ supabase: { ...ADMIN, [SAVED_KEYS]: saved() } });
    expect(await call("GET")).toEqual([200, { has_meta_key, has_google_ads_key }]);
  });
});

describe("saving a key", () => {
  const saved = { ...ADMIN, [SAVE]: [201, { meta_key: "x", google_ads_key: null }] };

  test("stores the Meta key encrypted, and does not touch the other one", async () => {
    const calls = fakeProviders({ supabase: saved });
    expect(await put({ meta_key: ` ${KEY}\n` })).toEqual([200, { has_meta_key: true, has_google_ads_key: false }]);
    const [change] = writes(calls);
    expect(decodeURIComponent(change.path)).toContain("on_conflict=organisation_id");
    expect(Object.keys(change.body)).toEqual(["meta_key"]);
    expect(decryptText(change.body.meta_key, ORGANISATION_ID)).toBe(KEY);
  });

  test("encrypts for the organisation of the login, whatever the request says", async () => {
    const calls = fakeProviders({ supabase: saved });
    await put({ meta_key: KEY, organisation_id: "6f1c1d5e-0000-4000-8000-0000000000f1" });
    const [{ body }] = writes(calls);
    expect(Object.keys(body)).toEqual(["meta_key"]);
    expect(decryptText(body.meta_key, ORGANISATION_ID)).toBe(KEY);
  });

  test("keeps only the two parts of a Google key file that we use", async () => {
    const calls = fakeProviders({ supabase: saved });
    await put({ google_ads_key: GOOGLE_KEY });
    const [{ body }] = writes(calls);
    expect(Object.keys(body)).toEqual(["google_ads_key"]);
    const { client_email, private_key } = JSON.parse(GOOGLE_KEY);
    expect(JSON.parse(decryptText(body.google_ads_key, ORGANISATION_ID))).toEqual({ client_email, private_key });
  });

  test("null removes one", async () => {
    const calls = fakeProviders({ supabase: saved });
    expect((await put({ google_ads_key: null }))[0]).toBe(200);
    expect(writes(calls)[0].body).toEqual({ google_ads_key: null });
  });

  const googleFile = (change) => JSON.stringify({ ...JSON.parse(GOOGLE_KEY), ...change });
  const NOT_META = "This is not a Meta key. Paste the whole token of your system user.";
  const NOT_GOOGLE = "This is not a Google Ads key. Paste the whole JSON key file of your service account.";
  test.each([
    [{ meta_key: "" }, NOT_META],
    [{ meta_key: "short" }, NOT_META],
    [{ meta_key: `${KEY} ${KEY}` }, NOT_META],
    [{ meta_key: [KEY] }, NOT_META],
    [{ google_ads_key: KEY }, NOT_GOOGLE],
    [{ google_ads_key: "null" }, NOT_GOOGLE],
    [{ google_ads_key: JSON.parse(GOOGLE_KEY) }, NOT_GOOGLE],
    [{ google_ads_key: googleFile({ type: "authorized_user" }) }, NOT_GOOGLE],
    [{ google_ads_key: googleFile({ client_email: undefined }) }, NOT_GOOGLE],
    [{ google_ads_key: googleFile({ private_key: "abc" }) }, NOT_GOOGLE],
    [{}, "Send one key at a time."],
    [{ meta_key: KEY, google_ads_key: null }, "Send one key at a time."],
  ])("refuses a wrong body (%#)", async (body, error) => {
    const calls = fakeProviders({ supabase: ADMIN });
    expect(await put(body)).toEqual([400, { error }]);
    expect(writes(calls)).toHaveLength(0);
  });

  test("without our secret it fails, says why only in the log, and removing still works", async () => {
    const calls = fakeProviders({ supabase: saved });
    vi.stubEnv("ORGANISATION_KEYS_SECRET", "");
    expect(await put({ meta_key: KEY })).toEqual([500, { error: "Something went wrong. Please try again." }]);
    expect(String(console.error.mock.calls[0][0])).toContain("ORGANISATION_KEYS_SECRET is missing");
    expect(writes(calls)).toHaveLength(0);
    expect((await put({ meta_key: null }))[0]).toBe(200);
  });
});
