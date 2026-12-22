import { describe, expect, test } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const ACCOUNT = "6f1c1d5e-0000-4000-8000-0000000000a1";
const token = await makeToken();
const params = (call) => new URL(call.path, "http://supabase").searchParams;
const callsTo = (calls, start) => calls.filter((call) => `${call.method} ${call.path}`.includes(start));
const getLearning = (path) => send("GET", `/growth/${path}/learning?ad_account_id=${ACCOUNT}`, { token });

const DAYS = "/rest/v1/growth_ad_campaign_daily_metrics";
const ADSET_DAYS = "/rest/v1/growth_ad_adset_daily_metrics";
const AD_DAYS = "/rest/v1/growth_ad_daily_metrics";
const ADSETS = "/rest/v1/growth_ad_adsets";
const ADS = "/rest/v1/growth_ad_ad?";
const KPIS = "/rest/v1/campaign_kpi_config";
const ADSET_KPIS = "/rest/v1/adset_kpi_config";
const BENCHMARKS = "/rest/v1/campaign_benchmarks";
const ADSET_BENCHMARKS = "/rest/v1/adset_benchmarks";

const day = { campaign_id: "c1", campaign_name: "Winter", status: "Paused", objective: "SALES", metric_date: "2026-12-02" };
const kpis = { primary_kpi: "roas", primary_direction: "higher", secondary_kpis: [], min_results: 10, last_goal_change_at: null };
const benchmark = { id: "b1", values: { roas: 3 }, best_windows: ["[2026-10-12,2026-10-19)", "garbage"] };

test("every address needs a login and an ad account", async () => {
  const calls = fakeSupabase();
  for (const path of ["campaigns/c1", "adsets/s1", "ads/a1"]) {
    expect((await send("GET", `/growth/${path}/learning?ad_account_id=${ACCOUNT}`)).statusCode).toBe(401);
    expect((await send("GET", `/growth/${path}/learning`, { token })).statusCode).toBe(400);
  }
  expect((await send("POST", "/growth/kpi-settings", { body: {} })).statusCode).toBe(401);
  expect(calls).toHaveLength(0);
});

describe("the learning tab of a campaign", () => {
  const saved = { [KPIS]: [200, kpis], [BENCHMARKS]: [200, benchmark] };

  test("has the days, the settings and both benchmarks, and writes nothing", async () => {
    const calls = fakeSupabase({ [DAYS]: [200, [day]], ...saved });
    const page = (await getLearning("campaigns/c1")).json();
    expect(page).toMatchObject({ name: "Winter", status: "Paused", objective: "SALES", kpi_config: kpis });
    expect(page.days).toHaveLength(1);
    expect(page.active_benchmark.id).toBe("b1");
    expect(calls.every((call) => call.method === "GET")).toBe(true);
    expect(callsTo(calls, BENCHMARKS).map((call) => params(call).get("status")).sort()).toEqual(["eq.active", "eq.pending"]);
    expect(params(callsTo(calls, DAYS)[0]).get("order")).toBe("metric_date.desc,id.asc");
  });

  test("reads the best periods, and leaves out one that can't be read", async () => {
    fakeSupabase({ [DAYS]: [200, [day]], ...saved });
    const { active_benchmark } = (await getLearning("campaigns/c1")).json();
    expect(active_benchmark.best_windows).toEqual([{ start: "2026-10-12", end: "2026-10-18" }]);
  });

  test("a first visit has no settings and no benchmarks yet", async () => {
    fakeSupabase({ [DAYS]: [200, [day]], [KPIS]: [200, []], [BENCHMARKS]: [200, []] });
    expect((await getLearning("campaigns/c1")).json()).toMatchObject({
      kpi_config: null, active_benchmark: null, pending_benchmark: null,
    });
  });

  test("without anything stored, or hidden, it is a 404", async () => {
    fakeSupabase({ [DAYS]: [200, []], [KPIS]: [200, []], [BENCHMARKS]: [200, []] });
    expect((await getLearning("campaigns/c1")).statusCode).toBe(404);
  });

  test("a benchmark that fails to load is an error, not 'no benchmark'", async () => {
    fakeSupabase({ [DAYS]: [200, [day]], [KPIS]: [200, kpis], [BENCHMARKS]: [500, { message: "secret detail" }] });
    const answer = await getLearning("campaigns/c1");
    expect(answer.statusCode).toBe(500);
    expect(answer.body).not.toContain("secret detail");
  });
});

describe("the learning tab of an ad set", () => {
  const nothing = { [ADSET_KPIS]: [200, []], [ADSET_BENCHMARKS]: [200, []] };

  test("uses the tables of ad sets, and its own name and goal", async () => {
    const calls = fakeSupabase({
      [ADSET_DAYS]: [200, [{ adset_name: "Old" }]], [ADSETS]: [200, { adset_name: "New", performance_goal: "LEADS" }], ...nothing,
    });
    expect((await getLearning("adsets/s1")).json()).toMatchObject({ name: "New", objective: "LEADS" });
    expect(params(callsTo(calls, ADSET_KPIS)[0]).get("adset_id")).toBe("eq.s1");
  });

  test("without a row of its own the name comes from its days", async () => {
    fakeSupabase({ [ADSET_DAYS]: [200, [{ adset_name: "From days" }]], [ADSETS]: [200, []], ...nothing });
    expect((await getLearning("adsets/s1")).json()).toMatchObject({ name: "From days", objective: null });
  });
});

describe("the learning tab of an ad", () => {
  test("has the goal of its ad set, and no settings or benchmarks", async () => {
    const calls = fakeSupabase({
      [ADS]: [200, { adset_id: "s1", ad_name: "Banner" }], [AD_DAYS]: [200, [{ ad_name: "Old" }]], [ADSETS]: [200, { performance_goal: "LEADS" }],
    });
    expect((await getLearning("ads/a1")).json()).toMatchObject({ name: "Banner", objective: "LEADS", kpi_config: null, active_benchmark: null });
    expect(params(callsTo(calls, ADSETS)[0]).get("adset_id")).toBe("eq.s1");
  });

  test("without a row of its own the name comes from its days, and without days it is a 404", async () => {
    fakeSupabase({ [ADS]: [200, []], [AD_DAYS]: [200, [{ ad_name: "From days", adset_id: "s1" }]], [ADSETS]: [200, []] });
    expect((await getLearning("ads/a1")).json()).toMatchObject({ name: "From days", objective: null });
    fakeSupabase({ [ADS]: [200, []], [AD_DAYS]: [200, []] });
    expect((await getLearning("ads/a1")).statusCode).toBe(404);
  });
});

describe("saving the first KPI settings", () => {
  const chosen = { primary_kpi: "roas", primary_direction: "higher", secondary_kpis: [] };
  const body = { ad_account_id: ACCOUNT, level: "campaign", item_id: "c1", ...chosen };
  const post = (changes) => send("POST", "/growth/kpi-settings", { token, body: { ...body, ...changes } });

  test("anyone who sees the days saves them, and gets back what is saved", async () => {
    const calls = fakeSupabase({ [DAYS]: [200, { campaign_id: "c1" }], [`GET ${KPIS}`]: [200, kpis] });
    expect((await post()).json()).toEqual(kpis);
    expect(callsTo(calls, `POST ${KPIS}`)[0].body).toEqual({ ad_account_id: ACCOUNT, campaign_id: "c1", ...chosen });
  });

  test("two people at once: settings that exist stay, and the second gets the first ones", async () => {
    const first = { ...kpis, primary_kpi: "ctr" };
    fakeSupabase({ [DAYS]: [200, { campaign_id: "c1" }], [`POST ${KPIS}`]: [201, []], [`GET ${KPIS}`]: [200, first] });
    const answers = globalThis.fetch;
    const prefers = [];
    globalThis.fetch = (input, options) => {
      if (options?.method === "POST") prefers.push(new Headers(options.headers).get("prefer"));
      return answers(input, options);
    };
    expect((await post()).json()).toEqual(first);
    expect(prefers[0]).toContain("resolution=ignore-duplicates");
  });

  test("an ad set also saves its campaign, taken from its days", async () => {
    const calls = fakeSupabase({ [ADSET_DAYS]: [200, { campaign_id: "c9" }], [`GET ${ADSET_KPIS}`]: [200, kpis] });
    await post({ level: "adset", item_id: "s1", campaign_id: "other" });
    expect(callsTo(calls, `POST ${ADSET_KPIS}`)[0].body).toMatchObject({ adset_id: "s1", campaign_id: "c9" });
  });

  test("without days, or for someone who may not see them, nothing is saved", async () => {
    const calls = fakeSupabase({ [DAYS]: [200, []] });
    expect((await post()).statusCode).toBe(404);
    expect(callsTo(calls, "POST")).toHaveLength(0);
  });

  test("an ad, an unknown number and a wrong direction are refused", async () => {
    const calls = fakeSupabase();
    for (const wrong of [{ level: "ad" }, { item_id: "" }, { primary_kpi: "luck" }, { primary_direction: "up" }, { secondary_kpis: ["luck"] }, { secondary_kpis: null }]) {
      expect((await post(wrong)).statusCode).toBe(400);
    }
    expect(calls).toHaveLength(0);
  });
});
