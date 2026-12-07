import { describe, expect, test } from "bun:test";

import type { CampaignMetricRow } from "@/features/growth-and-analytics/types/campaigns";
import { filterRowsByRange, formatDay, rangeNote } from "@/features/growth-and-analytics/utils/learning/learningRange";

const BASE: CampaignMetricRow = {
  campaignId: "c1",
  campaignName: "One",
  status: "Active",
  objective: null,
  spend: 100,
  impressions: 1000,
  reach: 800,
  clicks: 10,
  cpm: 0,
  frequency: 1.5,
  conversions: 2,
  conversionValue: 0,
  searchImpressionShare: null,
  searchBudgetLostImpressionShare: null,
  searchRankLostImpressionShare: null,
  activeViewViewability: null,
  videoViews: 0,
  averageCpv: null,
  videoQuartileP25Rate: null,
  videoQuartileP50Rate: null,
  videoQuartileP75Rate: null,
  videoQuartileP100Rate: null,
  localShopVisits: 0,
  localWebsiteVisits: 0,
  localDirectionViews: 0,
  localCalls: 0,
  localOrders: 0,
  localMenuViews: 0,
  localOtherActions: 0,
  date: "",
};
const asRows = (dates: string[]): CampaignMetricRow[] => dates.map((date) => ({ ...BASE, date }));

describe("filterRowsByRange", () => {
  test("counts back from the newest stored day, not today", () => {
    const result = filterRowsByRange(asRows(["2026-01-01", "2026-01-05", "2026-01-07", "2026-01-08"]), 3);
    expect(result.end).toBe("2026-01-08");
    expect(result.rows.map((item) => item.date)).toEqual(["2026-01-07", "2026-01-08"]);
  });

  test("0 days keeps everything; no rows gives no end", () => {
    expect(filterRowsByRange(asRows(["2026-01-01", "2026-01-08"]), 0).rows).toHaveLength(2);
    expect(filterRowsByRange([], 7)).toEqual({ rows: [], end: null });
  });

  test("ignores future-dated rows when finding the end", () => {
    expect(filterRowsByRange(asRows(["2026-01-01", "2999-01-01"]), 7).end).toBe("2026-01-01");
  });
});

describe("formatDay / rangeNote", () => {
  test("formats with the year only when it is not this year", () => {
    expect(formatDay("2020-03-05")).toBe("5 Mar 2020");
    const thisYear = new Date().toISOString().slice(0, 4);
    expect(formatDay(`${thisYear}-03-05`)).toBe("5 Mar");
  });

  test("explains an old last day", () => {
    expect(rangeNote("2020-03-05")).toContain("Ranges count back from 5 Mar 2020");
    expect(rangeNote(null)).toContain("The range changes current numbers only.");
  });
});
