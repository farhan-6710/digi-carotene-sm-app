import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { runTool } from "../assistant/tools";
import { createUserClient } from "../lib/supabase";
import { fakeSupabase } from "./fakeSupabase";

const AD_ACCOUNT = "6f1c1d5e-0000-4000-8000-0000000000a1";
const ACCOUNT = "6f1c1d5e-0000-4000-8000-0000000000b1";
const PROFILE = "6f1c1d5e-0000-4000-8000-0000000000c1";
const PATH = "/growth";
const caller = { supabase: createUserClient("token"), basePath: PATH };
const run = (name, args) => runTool(caller, name, args);
const params = (call) => new URL(call.path, "http://supabase").searchParams;

const POST = {
  id: 7, account_id: PROFILE, post_id: "ig7", caption: "Hello", media_type: "REEL", created_at: "2026-12-01T10:00:00Z",
  reach: 10, impressions: 20, likes: 1, comments: 2, saves: 3, shares: 4, reposts: 5, post_thumbnail: null,
};
const DAY = {
  campaign_id: "c1", campaign_name: "Diwali Leads", status: "Active", objective: "LEADS", adset_id: "s1", adset_name: "Set",
  ad_id: "a1", ad_name: "Ad", metric_date: "2026-12-02", spend: "10.5", impressions: 100, reach: 80, clicks: 5, conversions: 2,
};
const TOTALS = { days: 1, spend: 10.5, impressions: 100, reach: 80, clicks: 5, conversions: 2, ctr: 5, cpc: 2.1, cpa: 5.25 };
const RECENT_DAY = { date: "2026-12-02", spend: 10.5, clicks: 5, conversions: 2 };

const CAMPAIGN_DAYS = "/rest/v1/growth_ad_campaign_daily_metrics";
const ADSET_DAYS = "/rest/v1/growth_ad_adset_daily_metrics";
const AD_DAYS = "/rest/v1/growth_ad_daily_metrics";
const ACCOUNTS = "/rest/v1/growth_organic_accounts";
const ORGANIC = {
  [ACCOUNTS]: [200, { id: ACCOUNT, platform: "instagram", account_name: "Shop", followers: 50, last_synced_at: null }],
  "/rest/v1/growth_organic_posts_metrics": [200, [POST]],
  "/rest/v1/growth_organic_daily_followers": [200, [{ date: "2026-12-01", followers_gained: 4 }]],
};

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());

// Gemini knows these names from the tool descriptions, so they may not change
describe("what Pulse tells Gemini", () => {
  test("the benchmark of a campaign", async () => {
    const benchmark = {
      id: "b1", mode: "auto", status: "active", values: { roas: 3 }, best_windows: ["[2026-10-12,2026-10-19)"],
      reason: null, created_at: "2026-10-20T00:00:00Z",
    };
    fakeSupabase({
      "/rest/v1/campaign_benchmarks": [200, benchmark],
      "/rest/v1/campaign_kpi_config": [200, { primary_kpi: "roas", secondary_kpis: ["ctr"], min_results: 10 }],
    });
    const args = { ad_account_id: AD_ACCOUNT, campaign_id: "c1" };
    expect(await run("get_campaign_benchmark", args)).toEqual({
      campaignId: "c1",
      benchmark: {
        mode: "auto", status: "active", values: { roas: 3 }, bestWindows: [{ start: "2026-10-12", end: "2026-10-18" }],
        reason: null, createdAt: "2026-10-20T00:00:00Z",
      },
      kpiConfig: { primaryKpi: "roas", secondaryKpis: ["ctr"] },
      learningLink: `/growth/campaigns/c1/learning?adAccount=${AD_ACCOUNT}`,
    });

    fakeSupabase({ "/rest/v1/": [200, []] });
    expect(await run("get_campaign_benchmark", args)).toMatchObject({ benchmark: null, kpiConfig: null });
  });

  test("one post", async () => {
    fakeSupabase({
      ...ORGANIC,
      "/rest/v1/growth_organic_posts_metrics": [200, POST],
      "/rest/v1/growth_organic_profiles": [200, { username: "shop", organic_account_id: ACCOUNT }],
    });
    expect(await run("get_organic_post_performance", { post_id: "7" })).toEqual({
      postId: "7", metaPostId: "ig7", organicAccountId: ACCOUNT, accountName: "Shop", caption: "Hello", mediaType: "REEL",
      createdAt: "2026-12-01T10:00:00Z", reach: 10, views: 20, likes: 1, comments: 2, saves: 3, shares: 4, reposts: 5,
      link: `/growth/content-performance/posts/7?account=${ACCOUNT}`,
    });
  });

  test("the overview of an account", async () => {
    const profile = { id: PROFILE, username: "shop", followers_count: 90 };
    const calls = fakeSupabase({ ...ORGANIC, "/rest/v1/growth_organic_profiles": [200, [profile]] });
    const answer = await run("get_organic_account_overview", { organic_account_id: ACCOUNT, from: "2026-12-01" });
    expect(answer).toEqual({
      organicAccountId: ACCOUNT, platform: "instagram", name: "Shop", username: "shop", followers: 90, followersGained: 4,
      from: "2026-12-01", to: null, postCount: 1,
      totals: { reach: 10, views: 20, likes: 1, comments: 2, saves: 3, shares: 4, reposts: 5 },
      recentPosts: [{
        postId: "7", metaPostId: "ig7", caption: "Hello", reach: 10, views: 20, likes: 1, comments: 2, shares: 4, saves: 3,
        createdAt: "2026-12-01T10:00:00Z", link: `/growth/content-performance/posts/7?account=${ACCOUNT}`,
      }],
      contentLink: `/growth/content-performance?account=${ACCOUNT}`,
    });
    const posts = calls.find(({ path }) => path.includes("posts_metrics"));
    expect(params(posts).getAll("created_at")).toEqual(["gte.2026-12-01T00:00:00.000Z"]);
  });

  test("an account without an Instagram profile, with a note", async () => {
    fakeSupabase({ ...ORGANIC, "/rest/v1/growth_organic_profiles": [200, []] });
    expect(await run("get_organic_account_overview", { organic_account_id: ACCOUNT })).toEqual({
      organicAccountId: ACCOUNT, platform: "instagram", name: "Shop", followers: 50,
      note: "No Instagram profile linked yet. Sync the account from Manage Accounts.",
      contentLink: `/growth/content-performance?account=${ACCOUNT}`,
    });
  });

  test("the connected accounts, at most 12, by name or platform", async () => {
    const accounts = Array.from({ length: 14 }, (_, index) => ({ id: `a${index}`, platform: "facebook", account_name: "Page", followers: 1, last_synced_at: null }));
    fakeSupabase({ [ACCOUNTS]: [200, [...accounts, { ...accounts[0], id: "shop", account_name: "Shop" }]] });
    expect((await run("list_organic_accounts", {})).accounts).toHaveLength(12);
    expect(await run("list_organic_accounts", { query: "SHOP" })).toEqual({
      accounts: [{
        organicAccountId: "shop", platform: "facebook", name: "Shop", followers: 1, lastSyncedAt: null,
        link: "/growth?account=shop", contentLink: "/growth/content-performance?account=shop",
      }],
    });
  });

  test("the campaigns of an account, the most expensive first", async () => {
    const calls = fakeSupabase({
      "/rest/v1/growth_ad_accounts": [200, { id: AD_ACCOUNT }],
      [CAMPAIGN_DAYS]: [200, [DAY, { ...DAY, campaign_name: "New name" }, { ...DAY, campaign_id: "c2", campaign_name: "Sale", spend: 90 }]],
    });
    const { campaigns, total } = await run("list_campaigns", { ad_account_id: AD_ACCOUNT, from: "2026-12-01", to: "2026-12-31" });
    expect(total).toBe(2);
    expect(campaigns.map(({ campaignId }) => campaignId)).toEqual(["c2", "c1"]);
    expect(campaigns[1]).toEqual({
      campaignId: "c1", name: "Diwali Leads", status: "Active", objective: "LEADS",
      days: 2, spend: 21, impressions: 200, reach: 160, clicks: 10, conversions: 4, ctr: 5, cpc: 2.1, cpa: 5.25,
      link: `/growth/campaigns/c1?adAccount=${AD_ACCOUNT}`, learningLink: `/growth/campaigns/c1/learning?adAccount=${AD_ACCOUNT}`,
    });
    const days = calls.find(({ path }) => path.startsWith(CAMPAIGN_DAYS));
    expect(params(days).getAll("metric_date")).toEqual(["gte.2026-12-01", "lte.2026-12-31"]);

    const found = await run("list_campaigns", { ad_account_id: AD_ACCOUNT, query: "leads diwali" });
    expect(found.campaigns).toHaveLength(1);
    expect(found.total).toBe(2);
  });

  test("one campaign, ad set and ad", async () => {
    const calls = fakeSupabase({ "/rest/v1/": [200, [DAY]] });
    const args = { ad_account_id: AD_ACCOUNT, from: "2026-12-01" };
    const shared = { campaignId: "c1", from: "2026-12-01", to: null, totals: TOTALS, recentDays: [RECENT_DAY] };
    expect(await run("get_campaign_performance", { ...args, campaign_id: "c1" })).toEqual({
      ...shared, name: "Diwali Leads", status: "Active", objective: "LEADS", link: `/growth/campaigns/c1?adAccount=${AD_ACCOUNT}`,
    });
    expect(await run("get_adset_performance", { ...args, adset_id: "s1" })).toEqual({ ...shared, adsetId: "s1", name: "Set" });
    expect(await run("get_ad_performance", { ...args, ad_id: "a1" })).toEqual({ ...shared, adId: "a1", adsetId: "s1", name: "Ad" });

    expect(calls.map(({ path }) => path.split("?")[0])).toEqual([CAMPAIGN_DAYS, ADSET_DAYS, AD_DAYS]);
    for (const call of calls) expect(params(call).get("order")).toBe("metric_date.desc,id.asc");
  });

  test("the ad sets of a campaign and the ads of an ad set, by name", async () => {
    const adsets = Array.from({ length: 13 }, (_, index) => ({ adset_id: `s${index}`, adset_name: "Set", status: null }));
    const calls = fakeSupabase({
      "/rest/v1/growth_ad_adsets": [200, adsets],
      "/rest/v1/growth_ad_ad?": [200, [{ ad_id: "a1", campaign_id: "c1", ad_name: "Ad", status: "Paused" }]],
    });
    const list = await run("list_adsets", { ad_account_id: AD_ACCOUNT, campaign_id: "c1" });
    expect(list.total).toBe(13);
    expect(list.adsets).toHaveLength(12);
    expect(list.adsets[0]).toEqual({ adsetId: "s0", name: "Set", status: "Active", link: `/growth/campaigns/c1/adsets/s0?adAccount=${AD_ACCOUNT}` });
    expect(await run("list_ads", { ad_account_id: AD_ACCOUNT, adset_id: "s1" })).toEqual({
      ads: [{ adId: "a1", name: "Ad", status: "Paused", campaignId: "c1" }], total: 1,
    });
    expect(params(calls[0]).get("campaign_id")).toBe("eq.c1");
    expect(params(calls[0]).get("order")).toBe("adset_name.asc,id.asc");
    expect(params(calls[1]).get("adset_id")).toBe("eq.s1");
    expect(params(calls[1]).get("order")).toBe("ad_name.asc,id.asc");
  });
});

describe("a tool that can't answer", () => {
  test("the lists of ad sets and ads need their parent, and the days alone may be empty", async () => {
    const calls = fakeSupabase({ "/rest/v1/": [200, []] });
    const args = { ad_account_id: AD_ACCOUNT };
    expect(await run("list_adsets", args)).toEqual({ error: "ad_account_id and campaign_id are required." });
    expect(await run("list_ads", args)).toEqual({ error: "ad_account_id and adset_id are required." });
    expect(calls).toHaveLength(0);

    expect(await run("get_campaign_performance", { ...args, campaign_id: "c1" })).toEqual({
      campaignId: "c1", totals: null, message: "No synced daily metrics for this campaign in that range.",
    });
    expect(await run("get_adset_performance", { ...args, adset_id: "s1" })).toEqual({
      adsetId: "s1", totals: null, message: "No synced daily metrics for this ad set in that range.",
    });
    expect(await run("get_ad_performance", { ...args, ad_id: "a1" })).toEqual({
      adId: "a1", totals: null, message: "No synced daily metrics for this ad in that range.",
    });
  });

  test("every tool for ads needs an ad account and a real period, before the database is asked", async () => {
    const calls = fakeSupabase();
    const ids = { campaign_id: "1", adset_id: "1", ad_id: "1" };
    const names = ["list_campaigns", "get_campaign_performance", "get_campaign_benchmark", "list_adsets", "get_adset_performance", "list_ads", "get_ad_performance"];
    for (const name of names) {
      expect((await run(name, ids)).error).toContain("required");
      expect(await run(name, { ...ids, ad_account_id: "mine" })).toEqual({ error: "Pick an ad account." });
    }
    for (const name of ["list_campaigns", "get_campaign_performance", "get_adset_performance", "get_ad_performance"]) {
      const args = { ...ids, ad_account_id: AD_ACCOUNT };
      expect(await run(name, { ...args, from: "yesterday" })).toEqual({ error: "Pick a valid period." });
      expect(await run(name, { ...args, to: "2026-02-31" })).toEqual({ error: "Pick a valid period." });
    }
    expect(calls).toHaveLength(0);
  });

  test("what the user may not see is not found", async () => {
    fakeSupabase({ "/rest/v1/": [200, []] });
    expect(await run("list_campaigns", { ad_account_id: AD_ACCOUNT })).toEqual({ error: "Ad account not found." });
    for (const id of [ACCOUNT, "mine"]) {
      expect(await run("get_organic_account_overview", { organic_account_id: id })).toEqual({ error: "Organic account not found." });
    }
    for (const id of ["7", "x", "1".repeat(30)]) {
      expect(await run("get_organic_post_performance", { post_id: id })).toEqual({ error: "Post not found in synced metrics." });
    }
  });

  test("an unknown tool is an answer, also a name that every object has", async () => {
    for (const name of ["delete_everything", "constructor", "__proto__", undefined]) {
      expect(await run(name, {})).toEqual({ error: `Unknown tool: ${name}` });
    }
  });

  test("a failed query never shows its details", async () => {
    fakeSupabase({ "/rest/v1/": [500, { code: "XX000", message: "secret table detail", details: null }] });
    expect(await run("list_organic_accounts", undefined)).toEqual({ error: "Something went wrong. Please try again." });
  });

  test("more than 1,000 days are all counted", async () => {
    fakeSupabase({ [CAMPAIGN_DAYS]: [200, [DAY]] });
    const fakeFetch = fetch;
    vi.stubGlobal("fetch", (input, options) =>
      new URL(input).searchParams.get("offset") === "0"
        ? Response.json(Array.from({ length: 1000 }, () => DAY))
        : fakeFetch(input, options),
    );
    const answer = await run("get_campaign_performance", { ad_account_id: AD_ACCOUNT, campaign_id: "c1" });
    expect(answer.totals.days).toBe(1001);
    expect(answer.recentDays).toHaveLength(7);
  });
});
