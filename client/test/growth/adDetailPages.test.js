import { describe, expect, test } from "vitest";

import { filterDaysByRange } from "@/utils/growth/campaigns/filterDaysByRange";
import { buildGrowthAdsetDetailView } from "@/utils/growth/campaigns/growthAdsetDetail";
import { buildGrowthCampaignDetailView } from "@/utils/growth/campaigns/growthCampaignDetail";

const ACCOUNT = { account_name: "Main account", currency_code: "USD" };
const ALL_TIME = {};

const adDay = (values) => ({
  campaign_id: "c1", adset_id: "s1", adset_name: "Name on the day", metric_date: "2026-03-01",
  spend: 0, impressions: 0, reach: 0, clicks: 0, cpm: 0, frequency: 0, conversions: 0,
  ...values,
});

const campaignDay = (values) => ({
  ...adDay({}), campaign_name: "Summer", status: "Active", objective: null,
  conversion_value: 0, search_impression_share: null, search_budget_lost_impression_share: null,
  search_rank_lost_impression_share: null, active_view_viewability: null, video_views: 0, average_cpv: null,
  video_quartile_p25_rate: null, video_quartile_p50_rate: null, video_quartile_p75_rate: null,
  video_quartile_p100_rate: null, local_shop_visits: 0, local_website_visits: 0, local_direction_views: 0,
  local_calls: 0, local_orders: 0, local_menu_views: 0, local_other_actions: 0,
  ...values,
});

const campaignPage = (values) => ({ campaign_days: [], adsets: [], adset_days: [], ...values });

describe("filterDaysByRange", () => {
  const days = ["2026-03-01", "2026-03-02", "2026-03-03"].map((metric_date) => ({ metric_date }));

  test("keeps the first and the last day of the period", () => {
    expect(filterDaysByRange(days, { from: "2026-03-01", to: "2026-03-02" })).toEqual(days.slice(0, 2));
  });

  test("keeps every day without a period", () => {
    expect(filterDaysByRange(days, ALL_TIME)).toEqual(days);
  });
});

describe("campaign page", () => {
  test("adds up the days of the period and keeps decimals", () => {
    const page = campaignPage({
      campaign_days: [
        campaignDay({ metric_date: "2026-03-03", spend: 99 }),
        campaignDay({ metric_date: "2026-03-02", spend: 10, impressions: 1000, clicks: 25, conversions: 1.5 }),
        campaignDay({ spend: 5, impressions: 1000, clicks: 5, conversions: 0.25 }),
      ],
    });
    const view = buildGrowthCampaignDetailView(page, ACCOUNT, { from: "2026-03-01", to: "2026-03-02" });
    expect(view).toMatchObject({ spend: 15, conversions: 1.75, ctr: 1.5, cpm: 7.5, currency_code: "USD" });
    expect(view.dailyRows).toHaveLength(2);
  });

  test("an unknown share is not 0: it stays out of the average", () => {
    const page = campaignPage({
      campaign_days: [
        campaignDay({ search_impression_share: 0.4 }),
        campaignDay({ search_impression_share: null }),
        campaignDay({ search_impression_share: 0 }),
      ],
    });
    const view = buildGrowthCampaignDetailView(page, ACCOUNT, ALL_TIME);
    expect(view.search_impression_share).toBe(0.2);
    expect(view.average_cpv).toBeNull();
  });

  test("a period without days still shows the name and status", () => {
    const page = campaignPage({ campaign_days: [campaignDay({ status: "Paused" })] });
    const view = buildGrowthCampaignDetailView(page, ACCOUNT, { from: "2026-05-01", to: "2026-05-31" });
    expect(view).toMatchObject({ campaign_name: "Summer", status: "Paused", spend: 0, dailyRows: [], adsetRows: [] });
  });

  test("opens with only days of its ad sets", () => {
    const view = buildGrowthCampaignDetailView(campaignPage({ adset_days: [adDay({ spend: 3 })] }), ACCOUNT, ALL_TIME);
    expect(view).toMatchObject({ campaign_id: "c1", campaign_name: "Campaign", status: "Completed" });
    expect(view.adsetRows[0]).toMatchObject({ name: "Name on the day", status: "Active", spend: 3 });
  });

  test("lists the ad sets by spend, with the name of the ad set itself", () => {
    const page = campaignPage({
      adsets: [{ adset_id: "s1", adset_name: "Name now", status: "Paused" }],
      adset_days: [
        adDay({ spend: 1, impressions: 100, cpm: 10 }),
        adDay({ spend: 1, impressions: 300, cpm: 20 }),
        adDay({ adset_id: "s2", spend: 9 }),
      ],
    });
    const { adsetRows } = buildGrowthCampaignDetailView(page, ACCOUNT, ALL_TIME);
    expect(adsetRows.map((row) => row.id)).toEqual(["s2", "s1"]);
    expect(adsetRows[1]).toMatchObject({ name: "Name now", status: "Paused", spend: 2, cpm: 17.5 });
  });
});

describe("ad set page", () => {
  test("opens without days, with zeros", () => {
    const page = { adset: { adset_id: "s1", adset_name: "Name now", status: null }, adset_days: [], ads: [], ad_days: [] };
    const view = buildGrowthAdsetDetailView(page, ACCOUNT, ALL_TIME);
    expect(view).toMatchObject({ adset_name: "Name now", status: "Active", spend: 0, ctr: 0, adRows: [] });
  });
});
