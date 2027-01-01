import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { decryptText } from "../lib/secretText";
import { fakeProviders, GOOGLE_KEY, GOOGLE_SECRETS, saveKeys, SAVED_KEYS, writes } from "./fakeProviders";
import { memberWith } from "./roles";
import { makeToken, ORGANISATION_ID, send } from "./testApp";

const KEY = "EAABsecretMetaKeyOfTheAgency123";
const GEMINI = "AIzaSecretGeminiKeyOfTheAgency-_123";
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
  for (const secret of [KEY, GEMINI, ...GOOGLE_SECRETS]) expect(text).not.toContain(secret);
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
    ["all", () => saveKeys(KEY, GOOGLE_KEY), true, true, true],
    ["two", () => saveKeys(null, GOOGLE_KEY), false, true, true],
    ["none yet", () => [200, []], false, false, false],
  ])("%s", async (_name, saved, has_meta_key, has_google_ads_key, has_gemini_key) => {
    vi.stubEnv("ORGANISATION_KEYS_SECRET", "ab".repeat(32));
    fakeProviders({ supabase: { ...ADMIN, [SAVED_KEYS]: saved() } });
    expect(await call("GET")).toEqual([200, { has_meta_key, has_google_ads_key, has_gemini_key }]);
  });
});

describe("saving a key", () => {
  const saved = { ...ADMIN, [SAVE]: [201, { meta_key: "x", google_ads_key: null, gemini_key: null }] };

  test("stores the Meta key encrypted, and does not touch the other one", async () => {
    const calls = fakeProviders({ supabase: saved });
    expect(await put({ meta_key: ` ${KEY}\n` })).toEqual([200, { has_meta_key: true, has_google_ads_key: false, has_gemini_key: false }]);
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
    await put({ google_ads_key: `\n ${GOOGLE_KEY} \n` });
    const [{ body }] = writes(calls);
    expect(Object.keys(body)).toEqual(["google_ads_key"]);
    const { client_email, private_key } = JSON.parse(GOOGLE_KEY);
    expect(JSON.parse(decryptText(body.google_ads_key, ORGANISATION_ID))).toEqual({ client_email, private_key });
  });

  test("stores the Gemini key encrypted, and does not touch the others", async () => {
    const calls = fakeProviders({ supabase: saved });
    expect((await put({ gemini_key: ` ${GEMINI}\n` }))[0]).toBe(200);
    const [{ body }] = writes(calls);
    expect(Object.keys(body)).toEqual(["gemini_key"]);
    expect(decryptText(body.gemini_key, ORGANISATION_ID)).toBe(GEMINI);
  });

  test("null removes one", async () => {
    const calls = fakeProviders({ supabase: saved });
    expect((await put({ google_ads_key: null }))[0]).toBe(200);
    expect(writes(calls)[0].body).toEqual({ google_ads_key: null });
  });

  const googleFile = (change) => JSON.stringify({ ...JSON.parse(GOOGLE_KEY), ...change });
  const toBase64 = (text) => Buffer.from(text).toString("base64");
  const NOT_META = "This is not a Meta access token. Paste the whole token of your system user.";
  const IS_GOOGLE = "This is a Google key. Paste it as the Google Ads key.";
  const IN_BASE64 = "This key is in base64. Paste the JSON key file from Google Cloud instead.";
  const NOT_WHOLE = "This is not a complete JSON key file. Paste the whole file from Google Cloud.";
  const NOT_GEMINI = "This is not a Gemini API key. Paste the whole key from Google AI Studio.";
  const NOT_SERVICE =
    "This JSON file is not a service account key. Create a JSON key for your service account in Google Cloud.";
  test.each([
    ["an empty Meta key", { meta_key: "" }, NOT_META],
    ["a Meta key that is too short", { meta_key: "short" }, NOT_META],
    ["two Meta keys", { meta_key: `${KEY} ${KEY}` }, NOT_META],
    ["a Meta key that is no text", { meta_key: [KEY] }, NOT_META],
    ["a Google key file as the Meta key", { meta_key: `\n${GOOGLE_KEY}\n` }, IS_GOOGLE],
    ["a Google key file in base64", { google_ads_key: toBase64(GOOGLE_KEY) }, IN_BASE64],
    ["base64 in several lines", { google_ads_key: ` ${toBase64(GOOGLE_KEY).replace(/.{76}/g, "$&\n")}\n` }, IN_BASE64],
    ["a Meta key as the Google key", { google_ads_key: KEY }, NOT_WHOLE],
    ["a file that is cut off", { google_ads_key: GOOGLE_KEY.slice(0, -20) }, NOT_WHOLE],
    ["an empty Google key", { google_ads_key: " " }, NOT_WHOLE],
    ["the word null", { google_ads_key: "null" }, NOT_WHOLE],
    ["a Google key that is no text", { google_ads_key: JSON.parse(GOOGLE_KEY) }, NOT_WHOLE],
    ["an OAuth client file", { google_ads_key: '{"installed":{"client_id":"1","client_secret":"x"}}' }, NOT_SERVICE],
    ["another type of key", { google_ads_key: googleFile({ type: "authorized_user" }) }, NOT_SERVICE],
    ["a file without the email", { google_ads_key: googleFile({ client_email: undefined }) }, NOT_SERVICE],
    ["a file without the private key", { google_ads_key: googleFile({ private_key: undefined }) }, NOT_SERVICE],
    ["a file with a broken private key", { google_ads_key: googleFile({ private_key: "abc" }) }, NOT_SERVICE],
    ["an empty Gemini key", { gemini_key: " " }, NOT_GEMINI],
    ["two Gemini keys", { gemini_key: `${GEMINI} ${GEMINI}` }, NOT_GEMINI],
    ["a Gemini key that is no text", { gemini_key: [GEMINI] }, NOT_GEMINI],
    ["a Google key file as the Gemini key", { gemini_key: GOOGLE_KEY }, NOT_GEMINI],
    ["no key", {}, "Send one key at a time."],
    ["a Gemini key with another one", { gemini_key: GEMINI, meta_key: KEY }, "Send one key at a time."],
    ["both keys", { meta_key: KEY, google_ads_key: null }, "Send one key at a time."],
  ])("refuses %s and says what is wrong", async (_name, body, error) => {
    const calls = fakeProviders({ supabase: ADMIN });
    expect(await put(body)).toEqual([400, { error }]);
    expect(writes(calls)).toHaveLength(0);
    expect(console.error).not.toHaveBeenCalled();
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
