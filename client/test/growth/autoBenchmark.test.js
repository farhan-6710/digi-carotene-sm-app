import { describe, expect, test } from "vitest";

import { computeAutoBenchmark } from "@/utils/growth/learning/autoBenchmark";
import { countDaysOfData } from "@/utils/growth/learning/autoBenchmarkDates";

const BASE = {
  campaign_id: "c1",
  campaign_name: "One",
  status: "Active",
  objective: null,
  spend: 100,
  impressions: 1000,
  reach: 800,
  clicks: 10,
  cpm: 0,
  frequency: 1.5,
  conversions: 2,
  conversion_value: 0,
  search_impression_share: null,
  search_budget_lost_impression_share: null,
  search_rank_lost_impression_share: null,
  active_view_viewability: null,
  video_views: 0,
  average_cpv: null,
  video_quartile_p25_rate: null,
  video_quartile_p50_rate: null,
  video_quartile_p75_rate: null,
  video_quartile_p100_rate: null,
  local_shop_visits: 0,
  local_website_visits: 0,
  local_direction_views: 0,
  local_calls: 0,
  local_orders: 0,
  local_menu_views: 0,
  local_other_actions: 0,
  metric_date: "",
};

function daysAgo(days) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - days);
  return date.toISOString().slice(0, 10);
}

/** `count` consecutive days ending 3 days ago (the newest day the benchmark may use). */
function rows(count, patch = () => ({})) {
  return Array.from({ length: count }, (_, index) => ({
    ...BASE,
    metric_date: daysAgo(3 + (count - 1 - index)),
    ...patch(index),
  }));
}

const CONFIG = { primary_kpi: "cost_per_result", primary_direction: "lower" };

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
    expect(preview.windows).toEqual([{ start: data[7].metric_date, end: data[13].metric_date }]);
    expect(preview.values.cost_per_result).toBe(25);
  });

  test("p80 picks one window", () => {
    expect(computeAutoBenchmark(rows(21), { ...CONFIG, method: "p80" }).windows).toHaveLength(1);
  });

  test("counts windows excluded for low volume", () => {
    const preview = computeAutoBenchmark(rows(10), { ...CONFIG, min_results: 100 });
    expect(preview.status).toBe("insufficient_data");
    expect(preview.excluded.low_volume).toBe(4);
  });

  test("windows starting on or before a goal change are excluded", () => {
    const data = rows(10);
    const preview = computeAutoBenchmark(data, { ...CONFIG, last_goal_change_at: `${data[9].metric_date}T10:00:00Z` });
    expect(preview.excluded.before_goal_change).toBe(4);
  });

  test("windows with more than two learning days are excluded", () => {
    const data = rows(7);
    const learningDates = new Set([data[0].metric_date, data[1].metric_date, data[2].metric_date]);
    expect(computeAutoBenchmark(data, { ...CONFIG, learningDates }).excluded.learning).toBe(1);
  });

  test("a day with no conversions and a click spike flags tracking", () => {
    const data = rows(7, (index) => (index === 3 ? { conversions: 0, clicks: 100 } : { conversions: 3 }));
    expect(computeAutoBenchmark(data, CONFIG).excluded.tracking).toBe(1);
  });
});

describe("date helpers", () => {
  test("countDaysOfData counts distinct days", () => {
    expect(countDaysOfData([{ ...BASE, metric_date: "2026-01-01T05:00:00Z" }, { ...BASE, metric_date: "2026-01-01" }])).toBe(1);
  });
});
