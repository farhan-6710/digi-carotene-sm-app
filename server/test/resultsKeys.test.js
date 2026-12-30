import { decodeJwt } from "jose";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { fakeProviders, GOOGLE_KEY, lastLine, makeGoogleKeyFile, META_KEY, saveKeys, SAVED_KEYS, writes } from "./fakeProviders";
import { memberWith } from "./roles";
import { makeToken, send } from "./testApp";

// Which key goes to Meta and Google: always the one of the own organisation

const ID = "6f1c1d5e-0000-4000-8000-0000000000a1";
const META = { id: ID, platform: "meta_ads", ad_account_id: "act_1" };
const GOOGLE = { id: ID, platform: "google_ads", ad_account_id: "1234567890", manager_id: "1112223334" };
const PAGE = { id: ID, platform: "facebook", account_id: "55", followers: 1 };
const token = await makeToken();

const database = (account, more = {}) => ({
  "GET /rest/v1/dc_growth_ad_accounts": [200, account],
  "GET /rest/v1/dc_growth_organic_accounts": [200, account],
  "/rest/v1/": [200, []],
  ...more,
});
const sync = (login = token) => send("POST", `/results/ad-accounts/${ID}/sync`, { token: login });
const usedMetaKeys = (calls) => [...new Set(calls.meta.map((url) => url.searchParams.get("access_token")))];
const signedInWith = (calls) => calls.googleSignIn.map((body) => decodeJwt(body.get("assertion")).iss);

beforeEach(() => {
  vi.stubEnv("ORGANISATION_KEYS_SECRET", "ab".repeat(32));
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("two organisations with the same ad account", () => {
  const FILE_B = makeGoogleKeyFile("app@agency-b.iam.gserviceaccount.com");
  const keysOf = { a: [META_KEY, GOOGLE_KEY], b: ["META-SECRET-OF-B", JSON.stringify(FILE_B)] };
  const IDS = { a: "6f1c1d5e-0000-4000-8000-0000000000f0", b: "6f1c1d5e-0000-4000-8000-0000000000f1" };
  const EMAILS = { a: JSON.parse(GOOGLE_KEY).client_email, b: FILE_B.client_email };

  // The database gives each login the key and the row of its own organisation. `logins` is { a, b }
  function fakeTwoOrganisations(account, logins) {
    const calls = fakeProviders({
      supabase: database(account),
      googleSignIn: (body) => Response.json({ access_token: `ACCESS ${decodeJwt(body.get("assertion")).iss}` }),
    });
    const callAll = fetch;
    vi.stubGlobal("fetch", (input, options = {}) => {
      const name = new Headers(options.headers).get("authorization") === `Bearer ${logins.a}` ? "a" : "b";
      const isAccount = options.method === "GET" && String(input).includes("dc_growth_ad_accounts");
      if (isAccount) return Promise.resolve(Response.json({ ...account, id: `account of ${name}` }));
      if (!String(input).includes("dc_organisation_keys")) return callAll(input, options);
      return Promise.resolve(Response.json(saveKeys(...keysOf[name], IDS[name])[1]));
    });
    return calls;
  }
  const makeLogins = async () => ({ a: token, b: await makeToken({ userId: "6f1c1d5e-0000-4000-8000-0000000000b1" }) });

  test("Meta: each uses its own key, right after each other", async () => {
    const logins = await makeLogins();
    const calls = fakeTwoOrganisations(META, logins);
    const used = [];
    for (const name of ["a", "b", "a"]) {
      calls.meta.length = 0;
      expect(lastLine(await sync(logins[name]))).toEqual({ result: { success: true } });
      used.push(usedMetaKeys(calls));
    }
    expect(used).toEqual([[keysOf.a[0]], [keysOf.b[0]], [keysOf.a[0]]]);
  });

  test("Google: each signs in with its own key file, and uses only its own access", async () => {
    const logins = await makeLogins();
    const calls = fakeTwoOrganisations(GOOGLE, logins);
    for (const name of ["a", "b", "a"]) {
      calls.google.length = 0;
      expect(lastLine(await sync(logins[name]))).toEqual({ result: { success: true } });
      const used = calls.google.map(({ headers }) => headers.Authorization);
      expect([...new Set(used)]).toEqual([`Bearer ACCESS ${EMAILS[name]}`]);
    }
    expect(signedInWith(calls)).toEqual([EMAILS.a, EMAILS.b, EMAILS.a]);
  });

  test("at the same time they don't mix either", async () => {
    const logins = await makeLogins();
    const calls = fakeTwoOrganisations(GOOGLE, logins);
    const answers = await Promise.all([sync(logins.a), sync(logins.b)]);
    expect(answers.map(lastLine)).toEqual([{ result: { success: true } }, { result: { success: true } }]);
    expect(signedInWith(calls).sort()).toEqual([EMAILS.a, EMAILS.b].sort());
    for (const email of Object.values(EMAILS)) {
      expect(calls.google.filter(({ headers }) => headers.Authorization === `Bearer ACCESS ${email}`)).toHaveLength(5);
    }
  });
});

test("a stored key works only in the row of its own organisation", async () => {
  const [, own] = saveKeys(META_KEY, GOOGLE_KEY);
  const other = { ...own, organisation_id: "6f1c1d5e-0000-4000-8000-0000000000f1" };
  for (const [account, provider] of [[META, "Meta"], [GOOGLE, "Google Ads"]]) {
    const calls = fakeProviders({ supabase: database(account, { [SAVED_KEYS]: [200, other] }) });
    expect((await sync()).json()).toEqual({ error: `The ${provider} key can't be read. Replace it in Settings → Organisation.` });
    expect([...calls.meta, ...calls.googleSignIn, ...writes(calls)]).toEqual([]);

    fakeProviders({ supabase: database(account, { [SAVED_KEYS]: [200, own] }) });
    expect(lastLine(await sync())).toEqual({ result: { success: true } });
  }
});

test("a replaced key is used at once, and the old one never again", async () => {
  fakeProviders({ supabase: database(META) });
  await sync();
  const calls = fakeProviders({ supabase: database(META, { [SAVED_KEYS]: saveKeys("META-NEW", null) }) });
  await sync();
  expect(usedMetaKeys(calls)).toEqual(["META-NEW"]);
});

test("a client updates their numbers with the key of their organisation, read with their own login", async () => {
  const client = { "/rest/v1/dc_profiles": [200, { client_id: "c1", team_members: null, clients: { is_active: true } }] };
  const calls = fakeProviders({ supabase: { ...client, ...database(META) } });
  const logins = [];
  const callAll = fetch;
  vi.stubGlobal("fetch", (input, options = {}) => {
    if (String(input).includes("dc_organisation_keys")) logins.push(new Headers(options.headers).get("authorization"));
    return callAll(input, options);
  });
  const clientToken = await makeToken({ userId: "6f1c1d5e-0000-4000-8000-0000000000c9" });
  expect(lastLine(await sync(clientToken))).toEqual({ result: { success: true } });
  expect(usedMetaKeys(calls)).toEqual([META_KEY]);
  expect(logins).toEqual([`Bearer ${clientToken}`]);
});

describe("without a key that works", () => {
  const TEAM = { "/rest/v1/dc_profiles": [200, { team_members: memberWith("m1", "Admin") }] };
  const post = (path, body) => send("POST", path, { token, body });
  const CASES = [
    ["a Meta update", META, "Meta", () => sync()],
    ["a Google update", GOOGLE, "Google Ads", () => sync()],
    ["a breakdown", META, "Meta", () => send("GET", `/results/campaigns/77/breakdown?ad_account_id=${ID}&breakdowns=age`, { token })],
    ["a Facebook Page", PAGE, "Meta", () => send("GET", `/results/organic-accounts/${ID}/facebook-numbers`, { token })],
    ["a new Google account", [], "Google Ads", () => post("/results/ad-accounts", GOOGLE)],
    ["a new Instagram account", [], "Meta", () => post("/results/organic-accounts", { platform: "instagram", account_id: "178" })],
  ];
  const expectNothingAsked = (calls) => expect([...calls.meta, ...calls.googleSignIn, ...calls.google, ...writes(calls)]).toEqual([]);

  test.each(CASES)("%s says where to add it, and asks and changes nothing", async (_name, account, provider, ask) => {
    for (const keys of [[200, []], saveKeys(null, null)]) {
      const calls = fakeProviders({ supabase: { ...TEAM, ...database(account, { [SAVED_KEYS]: keys }) } });
      const answer = await ask();
      expect([answer.statusCode, answer.json()]).toEqual([400, { error: `Add your ${provider} key in Settings → Organisation first.` }]);
      expectNothingAsked(calls);
    }
  });

  test.each(CASES)("%s with a key that can't be decrypted says to replace it", async (_name, account, provider, ask) => {
    const broken = [200, { organisation_id: "o1", meta_key: "broken", google_ads_key: "broken" }];
    const calls = fakeProviders({ supabase: { ...TEAM, ...database(account, { [SAVED_KEYS]: broken }) } });
    const answer = await ask();
    const error = `The ${provider} key can't be read. Replace it in Settings → Organisation.`;
    expect([answer.statusCode, answer.json()]).toEqual([400, { error }]);
    expectNothingAsked(calls);
  });

  test("a key that Meta or Google refuses says to replace it, and the old numbers stay", async () => {
    const meta = () => ({ error: { code: 190, message: "Session has expired" } });
    const googleSignIn = () => Response.json({ error: "invalid_grant" }, { status: 400 });
    for (const account of [META, GOOGLE]) {
      const calls = fakeProviders({ supabase: database(account), meta, googleSignIn });
      expect(lastLine(await sync()).error).toContain("Replace it in Settings → Organisation.");
      expect(writes(calls)).toHaveLength(0);
    }
  });

  test("our secret is missing: nothing is asked, and the rest of the app still works", async () => {
    const calls = fakeProviders({ supabase: database([META]) });
    vi.stubEnv("ORGANISATION_KEYS_SECRET", "");
    const answer = await sync();
    expect([answer.statusCode, answer.json()]).toEqual([500, { error: "Something went wrong. Please try again." }]);
    expect(String(console.error.mock.calls[0][0])).toContain("ORGANISATION_KEYS_SECRET is missing");
    expectNothingAsked(calls);
    expect((await send("GET", "/results/ad-accounts", { token })).statusCode).toBe(200);
  });
});
