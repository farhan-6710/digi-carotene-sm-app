import { EventEmitter } from "node:events";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { syncAccount } from "../results/syncAccount";
import { sendSteps } from "../lib/sendSteps";
import { createUserClient } from "../lib/supabase";
import { fakeProviders, lastLine, META_KEY, readLines, writes } from "./fakeProviders";
import { makeToken, send } from "./testApp";

const ID = "6f1c1d5e-0000-4000-8000-0000000000a1";
const token = await makeToken();
const META = { id: ID, platform: "meta_ads", ad_account_id: "act_1" };
const GOOGLE = { id: ID, platform: "google_ads", ad_account_id: "1234567890", manager_id: "1112223334" };
const INSTAGRAM = { id: ID, platform: "instagram", account_id: "178" };

const syncAd = () => send("POST", `/results/ad-accounts/${ID}/sync`, { token });
const syncOrganic = () => send("POST", `/results/organic-accounts/${ID}/sync`, { token });

// What the database answers: the account, and one old row next to the row that is saved now
const database = (account, more = {}) => ({
  ...more,
  "GET /rest/v1/dc_growth_ad_accounts": [200, account],
  "GET /rest/v1/dc_growth_organic_accounts": [200, account],
  "PATCH /rest/v1/": [200, []],
  "DELETE /rest/v1/": [200, []],
  "POST /rest/v1/dc_growth_organic_profiles": [200, { id: "profile" }],
  "POST /rest/v1/": [200, [{ id: "new" }]],
  "GET /rest/v1/": [200, [{ id: "new" }, { id: "old" }]],
});

const NUMBERS = { date_start: "2026-12-20", spend: "5", impressions: "10", clicks: "1" };
const metaAds = (url) => {
  const name = url.pathname.split("/").at(-1);
  if (name === "campaigns") return { data: [{ id: "c1", status: "ACTIVE", objective: "LEADS" }] };
  if (name === "adsets") return { data: [{ id: "s1", campaign_id: "c1", name: "Set" }] };
  if (name === "ads") return { data: [{ id: "a1", campaign_id: "c1", adset_id: "s1", name: "Ad" }] };
  const { since } = JSON.parse(url.searchParams.get("time_range"));
  return { data: [{ ...NUMBERS, date_start: since, campaign_id: "c1", adset_id: "s1", ad_id: "a1" }] };
};
const instagram = (url) => {
  const path = url.pathname.split("/").slice(2).join("/");
  const metric = url.searchParams.get("metric");
  if (path === "178") return { followers_count: 50, username: "shop" };
  if (path === "178/media") return { data: [{ id: "9", timestamp: "2026-12-20T10:00:00+0000" }, { id: "8", timestamp: "2020-01-01T00:00:00+0000" }] };
  if (metric === "follower_count") return { data: [{ name: metric, values: [{ end_time: "2026-12-20T08:00:00+0000", value: 3 }] }] };
  return { data: [{ name: metric, values: [{ value: 7 }] }] };
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-22T19:00:00Z") }); // 00:30 on 23 December in India
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  expect(JSON.stringify(console.error.mock.calls)).not.toContain(META_KEY);
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

test("nobody gets in without a login, and Meta is not called", async () => {
  const calls = fakeProviders();
  expect((await send("POST", `/results/ad-accounts/${ID}/sync`)).statusCode).toBe(401);
  expect((await send("POST", `/results/organic-accounts/${ID}/sync`)).statusCode).toBe(401);
  expect(calls.meta).toHaveLength(0);
});

test("an account the user may not see is a 404, and Meta is not called", async () => {
  const calls = fakeProviders({ supabase: { "/rest/v1/dc_growth_": [200, []] } });
  expect((await syncAd()).statusCode).toBe(404);
  expect((await syncOrganic()).statusCode).toBe(404);
  expect(calls.meta).toHaveLength(0);
});

test("a Facebook Page has no Refetch", async () => {
  const calls = fakeProviders({ supabase: database({ ...INSTAGRAM, platform: "facebook" }) });
  const res = await syncOrganic();
  expect(res.statusCode).toBe(400);
  expect(res.json().error).toContain("always up to date");
  expect(calls.meta).toHaveLength(0);
});

describe("Refetch of a Meta ad account", () => {
  test("sends a line per step, and the result last", async () => {
    fakeProviders({ supabase: database(META), meta: metaAds });
    const res = await syncAd();
    expect(res.statusCode).toBe(200);
    expect(res.headers["content-type"]).toContain("application/x-ndjson");
    const lines = readLines(res);
    expect(lines[0]).toEqual({ completed: 0, total: 5, label: "Loading campaigns and ads…" });
    expect(lines.at(-2)).toEqual({ completed: 5, total: 5, label: "All set — finishing up…" });
    expect(lines.at(-1)).toEqual({ result: { success: true } });
    expect(res.body).not.toContain(META_KEY);
  });

  test("asks for 90 days with today in India, in parts of at most 28 days", async () => {
    const calls = fakeProviders({ supabase: database(META), meta: metaAds });
    await syncAd();
    const parts = calls.meta
      .filter((url) => url.searchParams.get("level") === "ad")
      .map((url) => JSON.parse(url.searchParams.get("time_range")));
    expect(parts).toHaveLength(4);
    expect(parts[0].since).toBe("2026-09-25");
    expect(parts.at(-1).until).toBe("2026-12-23");
  });

  test("saves the new rows over the old ones first, then removes what is gone, then notes the time", async () => {
    const calls = fakeProviders({ supabase: database(META), meta: metaAds });
    await syncAd();
    const saved = writes(calls);
    expect(saved.map(({ method }) => method)).toEqual([...Array(5).fill(["POST", "DELETE"]).flat(), "PATCH"]);
    expect(decodeURIComponent(saved[0].path)).toContain("on_conflict=ad_account_id,adset_id");
    expect(saved[0].body[0]).toMatchObject({ ad_account_id: ID, adset_id: "s1", adset_name: "Set" });
    expect(decodeURIComponent(saved[1].path)).toContain("id=in.(old)");
    expect(saved[4].body).toHaveLength(4);
    expect(saved.at(-1).body).toEqual({ last_synced_at: "2026-12-22T19:00:00.000Z" });
    // Only days inside the period are replaced
    const days = calls.supabase.find(({ method, path }) => method === "GET" && path.includes("campaign_daily_metrics"));
    expect(days.path).toContain("metric_date=gte.2026-09-25&metric_date=lte.2026-12-23");
  });

  test("the placements of an ad set come from its targeting, the only place where Meta keeps them", async () => {
    const placements = {
      publisher_platforms: ["facebook", "instagram"],
      facebook_positions: ["feed"],
      instagram_positions: ["stream", "story"],
    };
    const meta = (url) => {
      if (!url.pathname.endsWith("/adsets")) return metaAds(url);
      return {
        data: [
          { id: "s1", campaign_id: "c1", optimization_goal: "PROFILE_VISIT", targeting: { age_min: 18, ...placements } },
          { id: "s2", campaign_id: "c1", targeting: { age_min: 18 } },
          { id: "s3", campaign_id: "c1" },
        ],
      };
    };
    const calls = fakeProviders({ supabase: database(META), meta });
    await syncAd();
    const asked = calls.meta.find((url) => url.pathname.endsWith("/adsets"));
    expect(asked.searchParams.get("fields")).toBe("id,name,campaign_id,status,optimization_goal,targeting");
    expect(writes(calls)[0].body).toMatchObject([
      { performance_goal: "PROFILE VISIT", placements_summary: "Facebook, Instagram · Facebook: Feed · Instagram: Stream, Story" },
      { placements_summary: null },
      { placements_summary: null },
    ]);
  });

  test("a failure at Meta saves nothing and is the last line", async () => {
    const meta = (url) =>
      url.searchParams.get("level") === "ad" ? { error: { code: 1, message: `Try later ${META_KEY}` } } : metaAds(url);
    const calls = fakeProviders({ supabase: database(META), meta });
    const res = await syncAd();
    expect(res.statusCode).toBe(200);
    expect(lastLine(res).error).toContain("Try later");
    expect(res.body).not.toContain(META_KEY);
    expect(writes(calls)).toHaveLength(0);
  });

  test("a failure while saving is a clear last line without details, and removes nothing", async () => {
    const failure = { code: "XX000", message: "secret table detail", details: null };
    const calls = fakeProviders({ supabase: database(META, { "POST /rest/v1/dc_growth_adsets": [500, failure] }), meta: metaAds });
    const res = await syncAd();
    expect(lastLine(res)).toEqual({ error: "Something went wrong. Please try again." });
    expect(writes(calls).some(({ method }) => method !== "POST")).toBe(false);
  });

  test("two at once: the second one is refused, and a later one works again", async () => {
    const slowMeta = (url) => new Promise((resolve) => setTimeout(() => resolve(metaAds(url)), 5));
    fakeProviders({ supabase: database(META), meta: slowMeta });
    const replies = await Promise.all([syncAd(), syncAd()]);
    const errors = replies.map(lastLine).filter((line) => line.error);
    expect(errors).toEqual([{ error: "This account is being refreshed right now. Try again in a few minutes." }]);
    expect(lastLine(await syncAd())).toEqual({ result: { success: true } });
  });
});

describe("Refetch of a Google ad account", () => {
  const row = {
    campaign: { id: "1", name: "Search" },
    adGroup: { id: "10", name: "G" },
    adGroupAd: { ad: { id: "100" } },
    segments: { date: "2026-12-20" },
    metrics: { clicks: "1" },
  };

  test("loads everything and saves it like Meta", async () => {
    const calls = fakeProviders({ supabase: database(GOOGLE), google: () => ({ results: [row] }) });
    const res = await syncAd();
    expect(readLines(res).map(({ completed }) => completed)).toEqual([0, 1, 2, 3, 4, 5, undefined]);
    expect(lastLine(res)).toEqual({ result: { success: true } });
    expect(calls.google).toHaveLength(5);
    expect(calls.google.filter(({ query }) => query.includes("BETWEEN '2026-09-25' AND '2026-12-23'"))).toHaveLength(3);
    expect(writes(calls)).toHaveLength(11);
    expect(calls.meta).toHaveLength(0);
  });

  test("a stored id that is not a number never reaches Google", async () => {
    const calls = fakeProviders({ supabase: database({ ...GOOGLE, manager_id: null }) });
    expect(lastLine(await syncAd()).error).toContain("Manager ID is required");
    expect(calls.google).toHaveLength(0);
  });
});

describe("Refetch of an Instagram account", () => {
  test("saves the profile, the posts of 90 days and the followers of 30 days", async () => {
    const calls = fakeProviders({ supabase: database(INSTAGRAM), meta: instagram });
    expect(lastLine(await syncOrganic())).toEqual({ result: { success: true } });
    const [profile, posts, , followers] = writes(calls);
    expect(profile.body).toMatchObject({ organic_account_id: ID, instagram_id: "178", username: "shop", followers_count: 50 });
    expect(posts.body).toHaveLength(1);
    expect(posts.body[0]).toMatchObject({ account_id: "profile", post_id: "9", reach: 7, impressions: 7 });
    expect(followers.body).toEqual([{ account_id: "profile", date: "2026-12-20", followers_gained: 3 }]);
    const asked = calls.meta.find((url) => url.searchParams.get("metric") === "follower_count").searchParams;
    expect(Number(asked.get("since")) * 1000).toBe(Date.parse("2026-11-23T00:00:00+05:30"));
    expect(Number(asked.get("until")) * 1000).toBe(Date.parse("2026-12-22T00:00:00+05:30"));
  });

  test("stored posts that are older than the loaded 90 days stay, and only posts inside them can be removed", async () => {
    const calls = fakeProviders({ supabase: database(INSTAGRAM), meta: instagram });
    await syncOrganic();
    // The posts that may be removed are looked up between the first and the last moment of the period in India
    const lookup = calls.supabase.find(({ method, path }) => method === "GET" && path.includes("dc_growth_organic_posts"));
    const { searchParams } = new URL(lookup.path, "http://supabase");
    expect(searchParams.getAll("created_at")).toEqual(["gte.2026-09-24T18:30:00.000Z", "lte.2026-12-23T18:29:59.999Z"]);
    expect(searchParams.get("account_id")).toBe("eq.profile");
    const removed = writes(calls).filter(({ method, path }) => method === "DELETE" && path.includes("dc_growth_organic_posts"));
    expect(removed.map(({ path }) => new URL(path, "http://supabase").searchParams.get("id"))).toEqual(["in.(old)"]);
  });

  test("a number Meta refuses for one post counts as 0", async () => {
    const meta = (url) => (url.searchParams.get("metric") === "reposts" ? { error: { code: 100, message: "No" } } : instagram(url));
    const calls = fakeProviders({ supabase: database(INSTAGRAM), meta });
    expect(lastLine(await syncOrganic())).toEqual({ result: { success: true } });
    expect(writes(calls)[1].body[0]).toMatchObject({ reposts: 0, reach: 7 });
  });

  test.each([4, 190])("error %i stops it, so no wrong zeros are saved", async (code) => {
    const meta = (url) => (url.searchParams.get("metric") === "reposts" ? { error: { code, message: "Stop" } } : instagram(url));
    const calls = fakeProviders({ supabase: database(INSTAGRAM), meta });
    expect(lastLine(await syncOrganic())).toHaveProperty("error");
    expect(writes(calls)).toHaveLength(0);
  });

  test("followers that can't be loaded save nothing", async () => {
    const meta = (url) => (url.searchParams.get("metric") === "follower_count" ? { error: { code: 1, message: "No" } } : instagram(url));
    const calls = fakeProviders({ supabase: database(INSTAGRAM), meta });
    expect(lastLine(await syncOrganic())).toHaveProperty("error");
    expect(writes(calls)).toHaveLength(0);
  });
});

describe("closing the reply", () => {
  const supabase = createUserClient(token);
  const makeReply = () => Object.assign(new EventEmitter(), { type: vi.fn(), flushHeaders: vi.fn(), write: vi.fn(), end: vi.fn() });
  const run = (res) => sendSteps(res, (steps) => syncAccount(supabase, "dc_growth_ad_accounts", META, { ...steps, key: META_KEY }));

  test("before saving it stops, saves nothing and frees the account", async () => {
    const res = makeReply();
    const calls = fakeProviders({
      supabase: database(META),
      meta: (url) => {
        if (url.searchParams.get("level") === "ad") res.emit("close");
        return metaAds(url);
      },
    });
    await run(res);
    expect(writes(calls)).toHaveLength(0);
    expect(res.end).toHaveBeenCalledOnce();
    expect(res.write.mock.calls.flat().join("")).not.toContain("error");
    expect(lastLine(await syncAd())).toEqual({ result: { success: true } });
  });

  test("while saving it is finished, so the numbers are complete", async () => {
    const res = makeReply();
    const calls = fakeProviders({ supabase: database(META), meta: metaAds });
    const callAll = fetch;
    vi.stubGlobal("fetch", (input, options) => {
      if (String(input).includes("dc_growth_adsets")) res.emit("close");
      return callAll(input, options);
    });
    await run(res);
    expect(writes(calls)).toHaveLength(11);
    expect(res.write.mock.calls.flat().join("")).not.toContain('"result"');
  });
});
