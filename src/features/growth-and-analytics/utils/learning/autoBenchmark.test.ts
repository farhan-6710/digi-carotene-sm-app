import { describe, expect, test } from "bun:test";

import type { CampaignMetricRow } from "@/features/growth-and-analytics/types/campaigns";
import { computeAutoBenchmark } from "@/features/growth-and-analytics/utils/learning/autoBenchmark";
import {
  countDaysOfData,
  windowsOverlapDays,
} from "@/features/growth-and-analytics/utils/learning/autoBenchmarkDates";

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

function daysAgo(days: number): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - days);
  return date.toISOString().slice(0, 10);
}

/** `count` consecutive days ending 3 days ago (the newest day the benchmark may use). */
function rows(count: number, patch: (index: number) => Partial<CampaignMetricRow> = () => ({})) {
  return Array.from({ length: count }, (_, index) => ({
    ...BASE,
    date: daysAgo(3 + (count - 1 - index)),
    ...patch(index),
  }));
}

const CONFIG = { primaryKpi: "cost_per_result" as const, primaryDirection: "lower" as const };

describe("computeAutoBenchmark", () => {
  test("no data is insufficient", () => {
    const preview = computeAutoBenchmark([], CONFIG);
    expect(preview).toMatchObject({ status: "insufficient_data", eligible: 0, windows: [], method: "top3" });
  });

  test("top3 picks three non-overlapping 7-day windows and sets the frequency band", () => {
    const preview = computeAutoBenchmark(rows(21), CONFIG);
    expect(preview.status).toBe("ok");
    expect(preview.eligible).toBe(15);
    expect(preview.windows).toHaveLength(3);
    expect(preview.values.cost_per_result).toBe(50);
    expect(preview.values.frequency_min).toBe(1.275);
    expect(preview.values.frequency_max).toBe(1.725);
  });

  test("best picks the single best window", () => {
    // Days 7-13 convert twice as well, so the window covering them wins.
    const data = rows(21, (index) => ({ conversions: index >= 7 && index <= 13 ? 4 : 2 }));
    const preview = computeAutoBenchmark(data, { ...CONFIG, method: "best" });
    expect(preview.windows).toEqual([{ start: data[7].date, end: data[13].date }]);
    expect(preview.values.cost_per_result).toBe(25);
  });

  test("p80 picks one window", () => {
    expect(computeAutoBenchmark(rows(21), { ...CONFIG, method: "p80" }).windows).toHaveLength(1);
  });

  test("counts windows excluded for low volume", () => {
    const preview = computeAutoBenchmark(rows(10), { ...CONFIG, minResults: 100 });
    expect(preview.status).toBe("insufficient_data");
    expect(preview.excluded.low_volume).toBe(4);
  });

  test("windows starting on or before a goal change are excluded", () => {
    const data = rows(10);
    const preview = computeAutoBenchmark(data, { ...CONFIG, lastGoalChangeAt: `${data[9].date}T10:00:00Z` });
    expect(preview.excluded.before_goal_change).toBe(4);
  });

  test("windows with more than two learning days are excluded", () => {
    const data = rows(7);
    const learningDates = new Set([data[0].date, data[1].date, data[2].date]);
    expect(computeAutoBenchmark(data, { ...CONFIG, learningDates }).excluded.learning).toBe(1);
  });

  test("a day with no conversions and a click spike flags tracking", () => {
    const data = rows(7, (index) => (index === 3 ? { conversions: 0, clicks: 100 } : { conversions: 3 }));
    expect(computeAutoBenchmark(data, CONFIG).excluded.tracking).toBe(1);
  });
});

describe("date helpers", () => {
  test("countDaysOfData counts distinct days", () => {
    expect(countDaysOfData([{ ...BASE, date: "2026-01-01T05:00:00Z" }, { ...BASE, date: "2026-01-01" }])).toBe(1);
  });

  test("windowsOverlapDays counts shared inclusive days", () => {
    const a = { start: "2026-01-01", end: "2026-01-07" };
    expect(windowsOverlapDays(a, { start: "2026-01-05", end: "2026-01-10" })).toBe(3);
    expect(windowsOverlapDays(a, { start: "2026-01-08", end: "2026-01-10" })).toBe(0);
  });
});
