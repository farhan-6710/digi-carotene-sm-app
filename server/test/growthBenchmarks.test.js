import { describe, expect, test } from "vitest";

import { fakeSupabase, makeToken, send, USER_ID } from "./testApp";

const ACCOUNT = "6f1c1d5e-0000-4000-8000-0000000000a1";
const ID = "6f1c1d5e-0000-4000-8000-0000000000d1";
const token = await makeToken();
const params = (call) => new URL(call.path, "http://supabase").searchParams;

const TABLE = "/rest/v1/campaign_benchmarks";
const RETIRE = `PATCH ${TABLE}?ad_account_id`;
const ACTIVATE = `PATCH ${TABLE}?id`;
const callsTo = (calls, start) => calls.filter((call) => `${call.method} ${call.path}`.startsWith(start));
const writesOf = (calls) => calls.filter((call) => call.method !== "GET").map((call) => call.body.status);

const asRole = (team_role) => ({ "/rest/v1/profiles": [200, { team_members: team_role ? { id: "m1", team_role } : null }] });
const saved = {
  "/rest/v1/growth_ad_accounts": [200, { platform: "google_ads", currency_code: "USD" }],
  "/rest/v1/growth_ad_campaign_daily_metrics": [200, { campaign_id: "c1" }],
  "/rest/v1/growth_ad_adset_daily_metrics": [200, { campaign_id: "c9" }],
  [`POST ${TABLE}`]: [201, { id: ID, ad_account_id: ACCOUNT, campaign_id: "c1" }],
  [RETIRE]: [200, [{ id: "old" }]],
  [ACTIVATE]: [200, [{ id: ID }]],
};

const manual = { ad_account_id: ACCOUNT, level: "campaign", item_id: "c1", mode: "manual", reason: " Best month ", values: { roas: 3 } };
const auto = {
  ...manual, mode: "auto", method: "top3", window_days: 7, lookback_days: 90, min_results: 10, reason: null,
  best_windows: [{ start: "2026-10-12", end: "2026-10-18" }], eligible_windows: 4, excluded: { low_volume: 1 }, auto_advance: true,
};
const create = (body) => send("POST", "/growth/benchmarks", { token, body });

test("nobody gets in without a login", async () => {
  const calls = fakeSupabase();
  const addresses = [
    ["GET", "benchmarks"], ["GET", "active-benchmarks"], ["POST", "benchmarks"],
    ["PUT", `benchmarks/${ID}/status`], ["PUT", `benchmarks/${ID}/new-best-dismissal`],
  ];
  for (const [method, path] of addresses) {
    expect((await send(method, `/growth/${path}?ad_account_id=${ACCOUNT}`, { body: {} })).statusCode).toBe(401);
  }
  expect(calls).toHaveLength(0);
});

describe("reading benchmarks", () => {
  test("the history of one campaign is newest first, with readable periods", async () => {
    const calls = fakeSupabase({ [TABLE]: [200, [{ id: ID, best_windows: ["[2026-10-12,2026-10-19)"] }]] });
    const answer = await send("GET", `/growth/benchmarks?ad_account_id=${ACCOUNT}&level=campaign&item_id=c1`, { token });
    expect(answer.json()).toEqual([{ id: ID, best_windows: [{ start: "2026-10-12", end: "2026-10-18" }] }]);
    expect(params(calls[0]).get("order")).toBe("created_at.desc,id.asc");
    expect(params(calls[0]).get("campaign_id")).toBe("eq.c1");
  });

  test("the history needs a campaign or an ad set", async () => {
    fakeSupabase();
    for (const query of ["level=ad&item_id=a1", "level=campaign", "level=campaign&item_id="]) {
      expect((await send("GET", `/growth/benchmarks?ad_account_id=${ACCOUNT}&${query}`, { token })).statusCode).toBe(400);
    }
  });

  test("the campaign list gets only the active ones", async () => {
    const calls = fakeSupabase({ [TABLE]: [200, [{ campaign_id: "c1", values: {} }]] });
    await send("GET", `/growth/active-benchmarks?ad_account_id=${ACCOUNT}`, { token });
    expect(params(calls[0]).get("status")).toBe("eq.active");
  });
});

describe("saving a benchmark", () => {
  test.each(["sm_executive", null])("of a %s waits for approval, whatever the browser says", async (role) => {
    const calls = fakeSupabase({ ...asRole(role), ...saved });
    const answer = await create({ ...manual, status: "active", approved_by: "me", created_by: "me" });
    expect(answer.json()).toEqual({ status: "pending" });
    const row = callsTo(calls, "POST")[0].body;
    expect(row).toMatchObject({ status: "pending", created_by: USER_ID });
    expect(row).not.toHaveProperty("approved_by");
    expect(callsTo(calls, "PATCH")).toHaveLength(0);
  });

  test.each(["admin", "manager"])("of a %s retires the old one and becomes active", async (role) => {
    const calls = fakeSupabase({ ...asRole(role), ...saved });
    expect((await create(manual)).json()).toEqual({ status: "active" });
    expect(writesOf(calls)).toEqual(["pending", "superseded", "active"]);
    const [retire] = callsTo(calls, RETIRE);
    expect([params(retire).get("status"), params(retire).get("campaign_id"), params(retire).get("id")]).toEqual(["eq.active", "eq.c1", `neq.${ID}`]);
    const [activate] = callsTo(calls, ACTIVATE);
    expect(activate.body.approved_by).toBe(USER_ID);
    expect(activate.body.approved_at).toBeTruthy();
  });

  test("fills in the empty values, and takes platform, currency and campaign from the database", async () => {
    const calls = fakeSupabase({ ...asRole("sm_executive"), ...saved });
    await create({ ...manual, platform: "meta_ads", currency: "INR", campaign_id: "other" });
    expect(callsTo(calls, "POST")[0].body).toMatchObject({
      ad_account_id: ACCOUNT, campaign_id: "c1", platform: "google_ads", currency: "USD", method: null, locked_kpis: [],
      edited_kpis: [], eligible_windows: 0, excluded: {}, auto_advance: false, suggest_updates: true, reason: "Best month",
    });
  });

  test("an automatic one stores its periods as ranges", async () => {
    const calls = fakeSupabase({ ...asRole("sm_executive"), ...saved });
    await create(auto);
    expect(callsTo(calls, "POST")[0].body).toMatchObject({
      method: "top3", window_days: 7, best_windows: ["[2026-10-12,2026-10-19)"], excluded: { low_volume: 1 }, auto_advance: true,
    });
  });

  test("an ad set keeps the campaign it belongs to", async () => {
    const table = "/rest/v1/adset_benchmarks";
    const calls = fakeSupabase({ ...asRole("sm_executive"), ...saved, [`POST ${table}`]: [201, { id: ID }] });
    await create({ ...manual, level: "adset", item_id: "s1" });
    expect(callsTo(calls, `POST ${table}`)[0].body).toMatchObject({ adset_id: "s1", campaign_id: "c9" });
  });

  test("an account or campaign that is missing or hidden is a 404", async () => {
    const calls = fakeSupabase({ ...saved, "/rest/v1/growth_ad_accounts": [200, []] });
    expect((await create(manual)).statusCode).toBe(404);
    fakeSupabase({ ...saved, "/rest/v1/growth_ad_campaign_daily_metrics": [200, []] });
    expect((await create(manual)).statusCode).toBe(404);
    expect(callsTo(calls, "POST")).toHaveLength(0);
  });

  test("wrong values are refused before the old benchmark is touched", async () => {
    const calls = fakeSupabase({ ...asRole("admin"), ...saved });
    const wrong = [
      { ...manual, ad_account_id: "mine" }, { ...manual, level: "ad" }, { ...manual, item_id: " " }, { ...manual, mode: "magic" },
      { ...manual, reason: " " }, { ...manual, method: "top3" }, { ...manual, values: {} }, { ...manual, values: null },
      { ...manual, values: { luck: 1 } }, { ...manual, values: { roas: "3" } }, { ...manual, values: { roas: -1 } },
      { ...manual, values: { frequency_min: 3, frequency_max: 1 } }, { ...manual, agreed_on: "2026-02-31" }, { ...manual, agreed_with: 5 },
      { ...auto, method: "worst" }, { ...auto, window_days: 0 }, { ...auto, min_results: 1.5 }, { ...auto, excluded: { luck: 1 } },
      { ...auto, best_windows: "all" }, { ...auto, best_windows: [{ start: "2026-10-18", end: "2026-10-12" }] }, { ...auto, eligible_windows: -1 },
    ];
    for (const body of wrong) {
      const answer = await create(body);
      expect([answer.statusCode, typeof answer.json().error]).toEqual([400, "string"]);
    }
    expect(calls).toHaveLength(0);
  });

  test("when the database refuses the new one, the old one stays active", async () => {
    const calls = fakeSupabase({ ...asRole("admin"), ...saved, [`POST ${TABLE}`]: [403, { code: "42501", message: "no" }] });
    expect((await create(manual)).statusCode).toBeGreaterThanOrEqual(400);
    expect(callsTo(calls, "PATCH")).toHaveLength(0);
  });

  test("when the last step fails, the message says what is active now", async () => {
    fakeSupabase({ ...asRole("admin"), ...saved, [ACTIVATE]: [500, { code: "XX000", message: "secret" }] });
    const answer = await create(manual);
    expect(answer.statusCode).toBe(409);
    expect(answer.json().error).toBe(
      "The new benchmark could not be made active. It is still waiting: approve it to try again. The old one is already retired, so there is no active benchmark now.",
    );
  });

  test("when the old one can't be retired, the new one is not made active", async () => {
    const calls = fakeSupabase({ ...asRole("admin"), ...saved, [RETIRE]: [500, { code: "XX000", message: "secret" }] });
    expect((await create(manual)).json().error).toContain("The old benchmark could not be retired");
    expect(callsTo(calls, ACTIVATE)).toHaveLength(0);
  });

  test("two at once: only one becomes active, and the other hears why", async () => {
    fakeSupabase({ ...asRole("admin"), ...saved, [RETIRE]: [200, []], [ACTIVATE]: [409, { code: "23505", message: "duplicate" }] });
    expect((await create(manual)).json().error).toContain("Someone else activated another benchmark");
  });
});

describe("approving and rejecting", () => {
  const review = (status, level = "campaign") => send("PUT", `/growth/benchmarks/${ID}/status`, { token, body: { level, status } });
  const waiting = { [`GET ${TABLE}`]: [200, { id: ID, status: "pending", ad_account_id: ACCOUNT, campaign_id: "c1" }] };

  test.each(["sm_executive", null])("a %s may not do it", async (role) => {
    const calls = fakeSupabase({ ...asRole(role), ...saved, ...waiting });
    expect((await review("active")).statusCode).toBe(403);
    expect((await review("rejected")).statusCode).toBe(403);
    expect(callsTo(calls, "PATCH")).toHaveLength(0);
  });

  test("approving retires the active one, and the login is the approver", async () => {
    const calls = fakeSupabase({ ...asRole("manager"), ...saved, ...waiting });
    expect((await review("active")).json()).toEqual({ status: "active" });
    expect(writesOf(calls)).toEqual(["superseded", "active"]);
    expect(callsTo(calls, ACTIVATE)[0].body.approved_by).toBe(USER_ID);
  });

  test("rejecting leaves the active one alone", async () => {
    const calls = fakeSupabase({ ...asRole("admin"), ...saved, ...waiting });
    expect((await review("rejected")).json()).toEqual({ status: "rejected" });
    expect(writesOf(calls)).toEqual(["rejected"]);
    expect(params(callsTo(calls, ACTIVATE)[0]).get("status")).toBe("eq.pending");
  });

  test("one that no longer waits is not changed, and the message says so", async () => {
    const calls = fakeSupabase({ ...asRole("admin"), ...saved, [`GET ${TABLE}`]: [200, { id: ID, status: "active" }] });
    for (const status of ["active", "rejected"]) {
      const answer = await review(status);
      expect([answer.statusCode, answer.json().error]).toEqual([409, "This benchmark is no longer waiting for approval."]);
    }
    expect(callsTo(calls, "PATCH")).toHaveLength(0);

    // Someone else was a moment faster
    fakeSupabase({ ...asRole("admin"), ...saved, ...waiting, [RETIRE]: [200, []], [ACTIVATE]: [200, []] });
    expect((await review("active")).statusCode).toBe(409);
    expect((await review("rejected")).statusCode).toBe(409);
  });

  test("a missing one is a 404, and another status is refused", async () => {
    fakeSupabase({ ...asRole("admin"), [`GET ${TABLE}`]: [200, []] });
    expect((await review("active")).statusCode).toBe(404);
    expect((await review("superseded")).statusCode).toBe(400);
    expect((await review("active", "ad")).statusCode).toBe(400);
  });
});

describe("dismissing 'New best'", () => {
  const dismiss = () => send("PUT", `/growth/benchmarks/${ID}/new-best-dismissal`, { token, body: { level: "campaign" } });

  test("hides it for 14 days, only on the active benchmark", async () => {
    const calls = fakeSupabase({ ...asRole("admin"), ...saved });
    expect((await dismiss()).statusCode).toBe(200);
    const [call] = callsTo(calls, "PATCH");
    const inTwoWeeks = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    expect(call.body).toEqual({ new_best_dismissed_until: inTwoWeeks });
    expect(params(call).get("status")).toBe("eq.active");
  });

  test("only an admin or a manager may do it, and a retired benchmark is a 404", async () => {
    const calls = fakeSupabase({ ...asRole("sm_executive"), ...saved });
    expect((await dismiss()).statusCode).toBe(403);
    expect(callsTo(calls, "PATCH")).toHaveLength(0);
    fakeSupabase({ ...asRole("admin"), [ACTIVATE]: [200, []] });
    expect((await dismiss()).statusCode).toBe(404);
  });
});
