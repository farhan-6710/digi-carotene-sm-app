import { describe, expect, test } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const ACCOUNT = "6f1c1d5e-0000-4000-8000-0000000000a1";
const token = await makeToken();
const params = (call) => new URL(call.path, "http://supabase").searchParams;
const get = (path) => send("GET", `/growth/${path}`, { token });

const ACCOUNT_ROW = "/rest/v1/growth_ad_accounts";
const CAMPAIGN_DAYS = "/rest/v1/growth_ad_campaign_daily_metrics";
const ADSET_DAYS = "/rest/v1/growth_ad_adset_daily_metrics";
const AD_DAYS = "/rest/v1/growth_ad_daily_metrics";
const ADSETS = "/rest/v1/growth_ad_adsets";
const ADS = "/rest/v1/growth_ad_ad?";
const callsTo = (calls, start) => calls.filter((call) => call.path.startsWith(start));

test("every address needs a login and an ad account", async () => {
  const calls = fakeSupabase();
  for (const path of ["campaigns", "campaigns/1", "campaigns/1/days", "adsets", "adsets/1", "adsets/1/days", "ads", "ads/1", "ads/1/days"]) {
    expect((await send("GET", `/growth/${path}?ad_account_id=${ACCOUNT}`)).statusCode).toBe(401);
    expect((await get(path)).statusCode).toBe(400);
    expect((await get(`${path}?ad_account_id=mine`)).statusCode).toBe(400);
  }
  expect(calls).toHaveLength(0);
});

describe("the campaigns of an account", () => {
  const path = `campaigns?ad_account_id=${ACCOUNT}`;

  test("an account that is missing or hidden is a 404", async () => {
    fakeSupabase({ [ACCOUNT_ROW]: [200, []], [CAMPAIGN_DAYS]: [200, []] });
    expect((await get(path)).statusCode).toBe(404);
  });

  test("a period includes its first and last day, and without one every day counts", async () => {
    const answers = { [ACCOUNT_ROW]: [200, { id: ACCOUNT }], [CAMPAIGN_DAYS]: [200, []] };
    const calls = fakeSupabase(answers);
    await get(`${path}&from=2026-12-01&to=2026-12-31`);
    const [call] = callsTo(calls, CAMPAIGN_DAYS);
    expect(params(call).getAll("metric_date")).toEqual(["gte.2026-12-01", "lte.2026-12-31"]);
    expect(params(call).get("ad_account_id")).toBe(`eq.${ACCOUNT}`);
    expect(params(call).get("order")).toBe("metric_date.asc,id.asc");

    const allCalls = fakeSupabase(answers);
    await get(path);
    expect(params(callsTo(allCalls, CAMPAIGN_DAYS)[0]).has("metric_date")).toBe(false);
  });

  test("only plain days are a period", async () => {
    const calls = fakeSupabase();
    for (const period of ["from=yesterday", "to=2026-12-01T00:00:00Z", "from="]) {
      expect((await get(`${path}&${period}`)).statusCode).toBe(400);
    }
    expect(calls).toHaveLength(0);
  });

  test("text becomes a number, decimals stay, and an unknown share is not 0", async () => {
    const day = { campaign_id: "00123", metric_date: "2026-12-01", spend: "12.50", conversions: "1.5" };
    const empty = { conversion_value: null, video_views: null, search_impression_share: null, average_cpv: null };
    fakeSupabase({
      [ACCOUNT_ROW]: [200, { id: ACCOUNT }],
      [CAMPAIGN_DAYS]: [200, [{ ...day, ...empty, active_view_viewability: "0.4" }]],
    });
    expect((await get(path)).json()).toEqual([
      {
        campaign_id: "00123",
        metric_date: "2026-12-01",
        spend: 12.5,
        conversions: 1.5,
        conversion_value: 0,
        video_views: 0,
        search_impression_share: null,
        average_cpv: null,
        active_view_viewability: 0.4,
      },
    ]);
  });

  test("reads past 1,000 days", async () => {
    fakeSupabase({ [ACCOUNT_ROW]: [200, { id: ACCOUNT }], [CAMPAIGN_DAYS]: [200, [{ campaign_id: "last", spend: 1 }]] });
    const page = Array.from({ length: 1000 }, () => ({ campaign_id: "1", spend: 1 }));
    const fakeFetch = globalThis.fetch;
    globalThis.fetch = (input, options) => {
      const { pathname, searchParams } = new URL(input);
      const isFirst = pathname === CAMPAIGN_DAYS && searchParams.get("offset") === "0";
      return isFirst ? Response.json(page) : fakeFetch(input, options);
    };
    expect((await get(path)).json()).toHaveLength(1001);
  });
});

describe("one campaign", () => {
  const path = `campaigns/00123?ad_account_id=${ACCOUNT}`;

  test("gives its days, ad sets and neighbours", async () => {
    const calls = fakeSupabase({
      [`${CAMPAIGN_DAYS}?select=id`]: [200, [{ id: "9", spend: 5 }, { id: "00123", spend: 9 }]],
      [CAMPAIGN_DAYS]: [200, [{ campaign_id: "00123", spend: "9" }]],
      [ADSETS]: [200, [{ adset_id: "s1", adset_name: "Set", status: "Active" }]],
      [ADSET_DAYS]: [200, [{ adset_id: "s1", spend: "9" }]],
    });
    expect((await get(path)).json()).toEqual({
      campaign_days: [{ campaign_id: "00123", spend: 9 }],
      adsets: [{ adset_id: "s1", adset_name: "Set", status: "Active" }],
      adset_days: [{ adset_id: "s1", spend: 9 }],
      previous_id: null,
      next_id: "9",
    });
    const [days, neighbors] = callsTo(calls, CAMPAIGN_DAYS).sort((call) => (params(call).get("campaign_id") ? -1 : 1));
    expect(params(days).get("campaign_id")).toBe("eq.00123");
    expect(params(days).get("order")).toBe("metric_date.desc,id.asc");
    expect(params(neighbors).has("campaign_id")).toBe(false);
  });

  test("opens when only its ad sets have days, and is a 404 when nothing has", async () => {
    fakeSupabase({ [ADSET_DAYS]: [200, [{ adset_id: "s1", spend: 1 }]], "/rest/v1/": [200, []] });
    expect((await get(path)).statusCode).toBe(200);

    fakeSupabase({ [ADSETS]: [200, [{ adset_id: "s1" }]], "/rest/v1/": [200, []] });
    expect((await get(path)).statusCode).toBe(404);
  });
});

describe("one ad set and one ad", () => {
  test("an ad set opens without days, and its neighbours are in its campaign", async () => {
    const calls = fakeSupabase({ [ADSETS]: [200, { adset_id: "s1", campaign_id: "c1" }], "/rest/v1/": [200, []] });
    expect((await get(`adsets/s1?ad_account_id=${ACCOUNT}`)).json()).toEqual({
      adset: { adset_id: "s1", campaign_id: "c1" },
      adset_days: [],
      ads: [],
      ad_days: [],
      previous_id: null,
      next_id: null,
    });
    expect(callsTo(calls, ADSET_DAYS).some((call) => params(call).get("campaign_id") === "eq.c1")).toBe(true);
  });

  test("an ad opens without days, and its neighbours are in its ad set", async () => {
    const calls = fakeSupabase({ [ADS]: [200, { ad_id: "a1", adset_id: "s1" }], "/rest/v1/": [200, []] });
    expect((await get(`ads/a1?ad_account_id=${ACCOUNT}`)).json()).toEqual({
      ad: { ad_id: "a1", adset_id: "s1" },
      ad_days: [],
      previous_id: null,
      next_id: null,
    });
    expect(callsTo(calls, AD_DAYS).some((call) => params(call).get("adset_id") === "eq.s1")).toBe(true);
  });

  test("without its own row it is a 404, even when it has days", async () => {
    fakeSupabase({ [ADSETS]: [200, []], [ADS]: [200, []], "/rest/v1/": [200, [{ spend: 1 }]] });
    expect((await get(`adsets/s1?ad_account_id=${ACCOUNT}`)).statusCode).toBe(404);
    expect((await get(`ads/a1?ad_account_id=${ACCOUNT}`)).statusCode).toBe(404);
  });
});

test("the lists of ad sets and ads need their parent, and the days alone may be empty", async () => {
  const calls = fakeSupabase({ "/rest/v1/": [200, []] });
  expect((await get(`adsets?ad_account_id=${ACCOUNT}`)).statusCode).toBe(400);
  expect((await get(`ads?ad_account_id=${ACCOUNT}`)).statusCode).toBe(400);
  expect(calls).toHaveLength(0);

  for (const path of ["adsets?campaign_id=c1&", "ads?adset_id=s1&", "campaigns/c1/days?", "adsets/s1/days?", "ads/a1/days?"]) {
    expect((await get(`${path}ad_account_id=${ACCOUNT}`)).json()).toEqual([]);
  }
});
