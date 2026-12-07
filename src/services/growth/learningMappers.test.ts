import { describe, expect, test } from "bun:test";

import {
  mapAdsetBenchmark,
  mapAdsetKpiConfig,
  mapCampaignBenchmark,
  mapCampaignKpiConfig,
} from "@/services/growth/learningMappers";
import type { BenchmarkRow, KpiConfigRow } from "@/services/growth/learningRows";

const KPI_ROW: KpiConfigRow = {
  id: "k1",
  ad_account_id: "acc",
  campaign_id: "camp",
  primary_kpi: "cpl",
  primary_direction: "lower",
  secondary_kpis: null,
  min_results: 10,
  qualified_call_seconds: 60,
  last_goal_change_at: null,
};

const BENCHMARK_ROW: BenchmarkRow = {
  id: "b1",
  ad_account_id: "acc",
  campaign_id: "camp",
  platform: "meta_ads",
  mode: "auto",
  method: "top3",
  window_days: 7,
  lookback_days: 90,
  min_results: 10,
  values: { cost_per_result: 120 },
  locked_kpis: null,
  edited_kpis: null,
  best_windows: ["[2026-10-12,2026-10-19)", "garbage"],
  eligible_windows: 3,
  excluded: null,
  attribution_setting: null,
  currency: "INR",
  reason: null,
  agreed_with: null,
  agreed_on: null,
  status: "active",
  auto_advance: false,
  suggest_updates: true,
  needs_review: false,
  created_by: null,
  approved_by: null,
  approved_at: null,
  superseded_at: null,
  new_best_dismissed_until: null,
  created_at: "2026-10-20T00:00:00Z",
};

describe("KPI config mappers", () => {
  test("campaign uses campaign_id and defaults empty secondary KPIs", () => {
    const config = mapCampaignKpiConfig(KPI_ROW);
    expect(config.campaignId).toBe("camp");
    expect(config.secondaryKpis).toEqual([]);
  });

  test("adset puts adset_id in campaignId", () => {
    expect(mapAdsetKpiConfig({ ...KPI_ROW, adset_id: "set" }).campaignId).toBe("set");
  });
});

describe("benchmark mappers", () => {
  test("campaign maps windows, dropping unparsable ones, and defaults nulls", () => {
    const benchmark = mapCampaignBenchmark(BENCHMARK_ROW);
    expect(benchmark.campaignId).toBe("camp");
    expect(benchmark.bestWindows).toEqual([{ start: "2026-10-12", end: "2026-10-18" }]);
    expect(benchmark.lockedKpis).toEqual([]);
    expect(benchmark.excluded).toEqual({});
  });

  test("adset puts adset_id in campaignId", () => {
    expect(mapAdsetBenchmark({ ...BENCHMARK_ROW, adset_id: "set" }).campaignId).toBe("set");
  });
});
