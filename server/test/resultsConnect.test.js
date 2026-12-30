import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { fakeProviders, GOOGLE_SECRETS, lastLine, META_KEY, PAGE_KEY, writes } from "./fakeProviders";
import { memberWith } from "./roles";
import { makeToken, send } from "./testApp";

const ID = "6f1c1d5e-0000-4000-8000-0000000000a1";
const CLIENT_ID = "6f1c1d5e-0000-4000-8000-0000000000c1";
const token = await makeToken();
const TEAM = { "/rest/v1/dc_profiles": [200, { team_members: memberWith("m1", "Editor/Designer") }] };
const NOT_TEAM = { "/rest/v1/dc_profiles": [200, { team_members: memberWith("m1", "Sales Manager") }] };

const META = { platform: "meta_ads", account_name: " Shop ads ", ad_account_id: " 123 ", currency_code: "", client_id: CLIENT_ID };
const GOOGLE = { ...META, platform: "google_ads", ad_account_id: "123-456-7890", manager_id: "987 654-3210" };
const INSTAGRAM = { platform: "instagram", account_name: "Shop", account_id: " 178 ", client_id: CLIENT_ID };
const FACEBOOK = { ...INSTAGRAM, platform: "facebook" };

const connectAd = (body) => send("POST", "/results/ad-accounts", { token, body });
const connectOrganic = (body) => send("POST", "/results/organic-accounts", { token, body });

// `saved` is the account as the database gives it back
const database = (saved, more = {}) => ({
  ...TEAM,
  "GET /rest/v1/dc_growth_ad_accounts": [200, []],
  "GET /rest/v1/dc_growth_organic_accounts": [200, []],
  "POST /rest/v1/dc_growth_ad_accounts": [201, saved],
  "POST /rest/v1/dc_growth_organic_accounts": [201, saved],
  "POST /rest/v1/dc_growth_organic_profiles": [200, { id: "profile" }],
  "/rest/v1/": [200, []],
  ...more,
});
const savedMeta = { id: ID, platform: "meta_ads", ad_account_id: "act_123", client: { client_name: "Acme" } };
const savedGoogle = { id: ID, platform: "google_ads", ad_account_id: "1234567890", manager_id: "9876543210" };
const savedInstagram = { id: ID, platform: "instagram", account_id: "178" };

const meta = (url) => {
  const fields = url.searchParams.get("fields");
  if (fields === "access_token") return { access_token: PAGE_KEY };
  if (fields?.startsWith("name,currency")) return { name: "At Meta", currency: "USD" };
  if (fields?.startsWith("name,fan_count")) return { name: "Page", fan_count: 9 };
  if (fields?.startsWith("username")) return { username: "shop", followers_count: 50 };
  return { data: [] };
};
const google = (query) =>
  query.includes("FROM customer") ? { results: [{ customer: { id: "1234567890", descriptiveName: "G", currencyCode: "EUR" } }] } : {};

let replies;
const keep = async (reply) => {
  const res = await reply;
  replies.push(res.body);
  return res;
};

beforeEach(() => {
  replies = [];
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  // No key may ever be in an answer or a log line
  const text = replies.join("") + JSON.stringify(console.error.mock.calls);
  for (const secret of [META_KEY, PAGE_KEY, ...GOOGLE_SECRETS]) expect(text).not.toContain(secret);
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("who may connect", () => {
  test("nobody without a login", async () => {
    const calls = fakeProviders();
    expect((await send("POST", "/results/ad-accounts", { body: META })).statusCode).toBe(401);
    expect((await send("POST", "/results/organic-accounts", { body: INSTAGRAM })).statusCode).toBe(401);
    expect(calls.supabase).toHaveLength(0);
  });

  test("a client or a sales role is refused before anything is asked or saved", async () => {
    const calls = fakeProviders({ supabase: NOT_TEAM, meta });
    for (const res of [await connectAd(META), await connectAd(GOOGLE), await connectOrganic(INSTAGRAM)]) {
      expect(res.statusCode).toBe(403);
    }
    expect([...calls.meta, ...calls.google, ...writes(calls)]).toHaveLength(0);
  });
});

describe("what is checked first", () => {
  test.each([
    [{ ...META, platform: "tiktok" }],
    [{ ...META, ad_account_id: "" }],
    [{ ...META, ad_account_id: 123 }],
    [{ ...META, ad_account_id: "act_1/../2" }],
    [{ ...META, client_id: "mine" }],
    [{ ...GOOGLE, manager_id: "" }],
    [{ ...GOOGLE, ad_account_id: "12a4567890" }],
    [{ ...GOOGLE, manager_id: "123/456789" }],
  ])("an ad account like %o is a 400", async (body) => {
    const calls = fakeProviders({ supabase: TEAM });
    expect((await connectAd(body)).statusCode).toBe(400);
    expect([...calls.meta, ...calls.google, ...writes(calls)]).toHaveLength(0);
  });

  test.each([
    [{ ...INSTAGRAM, platform: "tiktok" }],
    [{ ...INSTAGRAM, account_id: "" }],
    [{ ...INSTAGRAM, account_id: "me" }],
    [{ ...FACEBOOK, account_id: "1?fields=access_token" }],
    [{ ...INSTAGRAM, client_id: "mine" }],
  ])("an account like %o is a 400", async (body) => {
    const calls = fakeProviders({ supabase: TEAM });
    expect((await connectOrganic(body)).statusCode).toBe(400);
    expect([...calls.meta, ...writes(calls)]).toHaveLength(0);
  });

  test("an account that is connected already is a 409 with its name", async () => {
    const calls = fakeProviders({ supabase: { ...TEAM, "GET /rest/v1/dc_growth_": [200, { account_name: "Shop" }] } });
    for (const res of [await connectAd(META), await connectAd(GOOGLE), await connectOrganic(FACEBOOK)]) {
      expect(res.statusCode).toBe(409);
      expect(res.json().error).toBe('"Shop" is already connected.');
    }
    expect(calls.supabase.find(({ path }) => path.includes("dc_growth_ad_accounts")).path).toContain("ad_account_id=eq.act_123");
    expect([...calls.meta, ...calls.google]).toHaveLength(0);
  });
});

describe("connecting", () => {
  const inserted = (calls) => writes(calls).find(({ path }) => /growth_(ad|organic)_accounts/.test(path)).body;

  test("a Meta ad account gets its clean id and currency, and its numbers", async () => {
    const calls = fakeProviders({ supabase: database(savedMeta), meta });
    const res = await keep(connectAd(META));
    expect(lastLine(res)).toEqual({
      result: { id: ID, platform: "meta_ads", ad_account_id: "act_123", client_name: "Acme" },
    });
    expect(inserted(calls)).toEqual({
      platform: "meta_ads",
      client_id: CLIENT_ID,
      account_name: "Shop ads",
      ad_account_id: "act_123",
      currency_code: "USD",
    });
    expect(writes(calls).at(-1).body).toHaveProperty("last_synced_at");
  });

  test("a Google ad account is saved with digits only and its manager", async () => {
    const calls = fakeProviders({ supabase: database(savedGoogle), google });
    expect(lastLine(await keep(connectAd({ ...GOOGLE, currency_code: "INR" })))).toEqual({ result: { ...savedGoogle, client_name: "" } });
    expect(inserted(calls)).toMatchObject({ ad_account_id: "1234567890", manager_id: "9876543210", currency_code: "INR" });
  });

  test("a Google account our manager can't see is not saved", async () => {
    const calls = fakeProviders({ supabase: database(savedGoogle) });
    expect(lastLine(await keep(connectAd(GOOGLE))).error).toContain("Google Ads returned no customer");
    expect(writes(calls)).toHaveLength(0);
  });

  test("an Instagram account gets a profile and its numbers", async () => {
    const calls = fakeProviders({ supabase: database(savedInstagram), meta });
    expect(lastLine(await keep(connectOrganic(INSTAGRAM)))).toEqual({ result: savedInstagram });
    expect(inserted(calls)).toMatchObject({ account_id: "178", followers: 50, client_id: CLIENT_ID });
    expect(writes(calls)[1].path).toContain("dc_growth_organic_profiles");
  });

  test("a Facebook Page is only saved, read with its own key", async () => {
    const calls = fakeProviders({ supabase: database({ id: ID, platform: "facebook" }), meta });
    expect(lastLine(await keep(connectOrganic(FACEBOOK)))).toHaveProperty("result");
    expect(inserted(calls)).toMatchObject({ platform: "facebook", followers: 9 });
    expect(writes(calls)).toHaveLength(1);
    expect(calls.meta.at(-1).searchParams.get("access_token")).toBe(PAGE_KEY);
  });

  test("an account Meta does not know is not saved", async () => {
    const calls = fakeProviders({ supabase: database(savedMeta), meta: () => ({ error: { code: 803, message: "x" } }) });
    expect(lastLine(await keep(connectAd(META))).error).toContain("could not find this account id");
    expect(writes(calls)).toHaveLength(0);
  });

  test("someone else connected it in the meantime", async () => {
    const taken = { "POST /rest/v1/dc_growth_ad_accounts": [409, { code: "23505", message: "x", details: "y" }] };
    fakeProviders({ supabase: database(savedMeta, taken), meta });
    expect(lastLine(await keep(connectAd(META)))).toEqual({ error: "This ad account is already connected." });
  });

  test("when loading the numbers fails, the account stays and the message says so", async () => {
    const failing = (url) => (url.pathname.endsWith("/campaigns") ? { error: { code: 1, message: "Try later." } } : meta(url));
    const calls = fakeProviders({ supabase: database(savedMeta), meta: failing });
    expect(lastLine(await keep(connectAd(META)))).toEqual({
      error: 'Try later. The account is saved. Use "Update numbers" on its page to load them.',
    });
    expect(writes(calls)).toHaveLength(1);
  });
});
