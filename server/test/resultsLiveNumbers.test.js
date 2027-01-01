import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { META_VERSION } from "../results/callMeta";
import { fakeProviders, META_KEY, PAGE_KEY, writes } from "./fakeProviders";
import { makeToken, send } from "./testApp";

const ID = "6f1c1d5e-0000-4000-8000-0000000000a1";
const token = await makeToken();
const ACCOUNT = { id: ID, platform: "meta_ads", ad_account_id: "act_1" };
const PAGE = { id: ID, platform: "facebook", account_id: "55", followers: 1200 };

const saved = (account) => ({ "GET /rest/v1/dc_growth_": [200, account] });
const get = (path) => send("GET", `/results${path}`, { token });
const breakdown = (query, level = "campaigns") => get(`/${level}/77/breakdown?ad_account_id=${ID}&${query}`);
const facebook = (query = "") => get(`/organic-accounts/${ID}/facebook-numbers${query}`);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-22T19:00:00Z") }); // 23 December in India
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

test("nobody gets in without a login", async () => {
  const calls = fakeProviders();
  for (const path of [`/campaigns/77/breakdown?ad_account_id=${ID}&breakdowns=age`, `/organic-accounts/${ID}/facebook-numbers`]) {
    expect((await send("GET", `/results${path}`)).statusCode).toBe(401);
  }
  expect(calls.meta).toHaveLength(0);
});

test("an account the user may not see is a 404, and Meta is not called", async () => {
  const calls = fakeProviders({ supabase: saved([]) });
  expect((await breakdown("breakdowns=age")).statusCode).toBe(404);
  expect((await facebook()).statusCode).toBe(404);
  expect(calls.meta).toHaveLength(0);
});

describe("age, gender and placement", () => {
  test.each([
    `/campaigns/77/breakdown?breakdowns=age`,
    `/campaigns/7x/breakdown?ad_account_id=${ID}&breakdowns=age`,
    `/campaigns/77/breakdown?ad_account_id=${ID}`,
    `/campaigns/77/breakdown?ad_account_id=${ID}&breakdowns=`,
    `/campaigns/77/breakdown?ad_account_id=${ID}&breakdowns=age,country`,
    `/campaigns/77/breakdown?ad_account_id=${ID}&breakdowns=age&from=2026-12-01`,
    `/campaigns/77/breakdown?ad_account_id=${ID}&breakdowns=age&from=2026-12-09&to=2026-12-01`,
    `/campaigns/77/breakdown?ad_account_id=${ID}&breakdowns=age&from=2026-02-31&to=2026-03-01`,
  ])("%s is a 400", async (path) => {
    const calls = fakeProviders({ supabase: saved(ACCOUNT) });
    expect((await get(path)).statusCode).toBe(400);
    expect(calls.meta).toHaveLength(0);
  });

  test("a Google account has no such table", async () => {
    const calls = fakeProviders({ supabase: saved({ ...ACCOUNT, platform: "google_ads" }) });
    expect((await breakdown("breakdowns=age")).statusCode).toBe(400);
    expect(calls.meta).toHaveLength(0);
  });

  test.each([
    ["campaigns", "campaign"],
    ["adsets", "adset"],
    ["ads", "ad"],
  ])("%s asks for that one item in the chosen period", async (path, level) => {
    const calls = fakeProviders({
      supabase: saved(ACCOUNT),
      meta: () => ({ data: [{ age: "18-24", spend: "5", impressions: "10" }] }),
    });
    const res = await breakdown("breakdowns=age&from=2026-12-01&to=2026-12-05", path);
    expect(res.json().rows).toMatchObject([{ id: "age-18-24", age: "18-24", metrics: { spend: 5 } }]);
    const asked = Object.fromEntries(calls.meta[0].searchParams);
    expect(calls.meta).toHaveLength(1);
    expect(calls.meta[0].pathname).toBe(`/${META_VERSION}/act_1/insights`);
    expect(asked).toMatchObject({ level, breakdowns: "age", use_unified_attribution_setting: "true" });
    expect(JSON.parse(asked.filtering)).toEqual([{ field: `${level}.id`, operator: "IN", value: ["77"] }]);
    expect(JSON.parse(asked.time_range)).toEqual({ since: "2026-12-01", until: "2026-12-05" });
  });

  test("without a period it is the last 90 days, without today in India", async () => {
    const calls = fakeProviders({ supabase: saved(ACCOUNT) });
    await breakdown("breakdowns=gender");
    expect(JSON.parse(calls.meta[0].searchParams.get("time_range"))).toEqual({ since: "2026-09-24", until: "2026-12-22" });
  });

  test("age with gender also asks for age alone", async () => {
    const calls = fakeProviders({ supabase: saved(ACCOUNT) });
    await breakdown("breakdowns=gender,age");
    expect(calls.meta.map((url) => url.searchParams.get("breakdowns"))).toEqual(["age,gender", "age"]);
  });

  test("placement counts only what the totals call a result", async () => {
    const actions = [{ action_type: "lead", value: "2" }, { action_type: "purchase", value: "9" }];
    const calls = fakeProviders({
      supabase: saved(ACCOUNT),
      meta: (url) =>
        url.searchParams.has("breakdowns")
          ? { data: [{ platform_position: "feed", impressions: "10", actions }] }
          : { data: [{ results: [{ indicator: "actions:lead", values: [{ value: "2" }] }] }] },
    });
    const { rows } = (await breakdown("breakdowns=placement")).json();
    expect(rows).toMatchObject([{ placement: "Feed", metrics: { conversions: 2 } }]);
    const [byPlacement, totals] = calls.meta.map((url) => url.searchParams);
    expect(byPlacement.get("breakdowns")).toBe("publisher_platform,platform_position");
    expect(byPlacement.get("fields")).not.toContain("results");
    expect(byPlacement.has("use_unified_attribution_setting")).toBe(false);
    expect(totals.get("fields")).toContain("results");
  });

  test("an error of Meta is a clear message without the key", async () => {
    fakeProviders({ supabase: saved(ACCOUNT), meta: () => ({ error: { code: 1, message: `Busy ${META_KEY}` } }) });
    const res = await breakdown("breakdowns=age");
    expect(res.statusCode).toBe(400);
    expect(res.json().error).toContain("Busy");
    expect(res.body + JSON.stringify(console.error.mock.calls)).not.toContain(META_KEY);
  });
});

describe("a Facebook Page", () => {
  const meta = (url) => {
    if (url.searchParams.get("fields") === "access_token") return { access_token: PAGE_KEY };
    if (url.pathname.endsWith("/posts")) return { data: [{ id: "p", created_time: "2026-12-20T10:00:00+0000" }] };
    return { data: [{ name: "page_media_view", values: [{ value: 5, end_time: "2026-12-20T08:00:00+0000" }] }] };
  };

  test("asks for the last 90 days in parts, with the Page's own key, and stores nothing", async () => {
    const calls = fakeProviders({ supabase: saved(PAGE), meta });
    const res = await facebook();
    expect(res.json()).toMatchObject({ pageImpressions: 20, posts: [{ id: "p" }], dailyRows: [{ date: "2026-12-20", followers: 1200 }] });
    const parts = calls.meta.filter((url) => url.pathname === `/${META_VERSION}/55/insights`);
    expect(parts).toHaveLength(4);
    expect(Number(parts.at(-1).searchParams.get("until")) * 1000).toBe(Date.parse("2026-12-22T00:00:00+05:30"));
    expect(calls.meta.filter((url) => url.searchParams.get("access_token") === PAGE_KEY)).toHaveLength(5);
    expect(res.body).not.toContain(PAGE_KEY);
    expect(writes(calls)).toHaveLength(0);
  });

  test("another kind of account or a broken period is a 400", async () => {
    const calls = fakeProviders({ supabase: saved({ ...PAGE, platform: "instagram" }) });
    expect((await facebook()).statusCode).toBe(400);
    expect((await facebook("?from=soon&to=later")).statusCode).toBe(400);
    expect(calls.meta).toHaveLength(0);
  });
});
