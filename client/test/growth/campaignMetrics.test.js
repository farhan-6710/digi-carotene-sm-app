import { describe, expect, test } from "vitest";

import { buildCampaignRows } from "@/utils/growth/campaigns/campaignMetrics";
import { buildSpendTrend } from "@/utils/growth/campaigns/campaignSpendTrend";
import { buildCampaignStatCards } from "@/utils/growth/campaigns/campaignStatCards";

const BASE = {
  campaign_id: "c1",
  campaign_name: "One",
  status: "Active",
  objective: null,
  spend: 0,
  impressions: 0,
  reach: 0,
  clicks: 0,
  cpm: 0,
  frequency: 0,
  conversions: 0,
  conversion_value: 0,
  metric_date: "2026-03-01",
};

const row = (patch) => ({ ...BASE, ...patch });

describe("buildCampaignStatCards", () => {
  const rows = [
    row({ spend: 100, impressions: 1000, clicks: 10, conversions: 2 }),
    row({ campaign_id: "c2", spend: 50, impressions: 500, clicks: 5, conversions: 1 }),
  ];

  test("Meta shows conversions as the last card", () => {
    const cards = buildCampaignStatCards(rows, "INR");
    expect(cards.map((card) => card.id)).toEqual(["spend", "impressions", "clicks", "conversions"]);
    expect(cards[3].value).toBe("3");
    expect(cards[1].description).toBe("Across 2 campaigns");
  });

  test("Google search shows cost per click instead", () => {
    const search = rows.map((item) => ({ ...item, objective: "SEARCH" }));
    const cards = buildCampaignStatCards(search, "INR", "google_ads");
    expect(cards[3].id).toBe("avg_cpc");
  });
});

describe("buildSpendTrend", () => {
  test("is empty without rows", () => {
    expect(buildSpendTrend([])).toEqual({ points: [], granularity: "day" });
  });

  test("fills every day of a short span", () => {
    const trend = buildSpendTrend([
      row({ metric_date: "2026-03-01", spend: 5, conversions: 1 }),
      row({ metric_date: "2026-03-01", spend: 5 }),
      row({ metric_date: "2026-03-03", spend: 2 }),
    ]);
    expect(trend.granularity).toBe("day");
    expect(trend.points.map((point) => [point.date, point.spend, point.conversions])).toEqual([
      ["2026-03-01", 10, 1],
      ["2026-03-02", 0, 0],
      ["2026-03-03", 2, 0],
    ]);
  });

  test("groups by month for long spans", () => {
    const trend = buildSpendTrend([
      row({ metric_date: "2026-01-05", spend: 1 }),
      row({ metric_date: "2026-01-20", spend: 2 }),
      row({ metric_date: "2026-04-01", spend: 4 }),
    ]);
    expect(trend.granularity).toBe("month");
    expect(trend.points.map((point) => [point.date, point.spend])).toEqual([
      ["2026-01-01", 3],
      ["2026-04-01", 4],
    ]);
  });
});

describe("buildCampaignRows", () => {
  test("totals per campaign, keeps the last name and objective, and computes CTR", () => {
    const [first] = buildCampaignRows([
      row({ objective: "LEADS", spend: 10, impressions: 300, clicks: 4 }),
      row({ campaign_name: "Renamed", spend: 5, impressions: 100, clicks: 1 }),
    ]);
    expect(first).toEqual({
      id: "c1",
      name: "Renamed",
      status: "Active",
      objective: "LEADS",
      spend: 15,
      impressions: 400,
      clicks: 5,
      ctr: 1.25,
      conversions: 0,
    });
  });

  test("sorts active first, then by spend", () => {
    const rows = buildCampaignRows([
      row({ campaign_id: "paused", status: "Paused", spend: 999 }),
      row({ campaign_id: "small", spend: 1 }),
      row({ campaign_id: "big", spend: 50 }),
    ]);
    expect(rows.map((item) => item.id)).toEqual(["big", "small", "paused"]);
  });
});
