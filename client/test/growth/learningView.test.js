import { describe, expect, test } from "vitest";

import { buildCampaignLearningView } from "@/utils/growth/learning/buildCampaignLearningView";
import { enrichCampaignRowsWithLearning } from "@/utils/growth/learning/enrichCampaignRowsWithLearning";

const dayAgo = (days) => new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10);
const DAYS = Array.from({ length: 10 }, (_, index) => ({
  campaign_id: "c1", metric_date: dayAgo(index + 1), spend: 100, impressions: 1000, clicks: 10, conversions: 4, cpm: 100, frequency: 1.2,
}));
const KPI_CONFIG = {
  primary_kpi: "cost_per_result", primary_direction: "lower", secondary_kpis: ["cost_per_result", "ctr"], min_results: 10,
};
const ACTIVE = { id: "b1", mode: "manual", values: { cost_per_result: 50 }, best_windows: [], new_best_dismissed_until: null };

const buildView = (active_benchmark) =>
  buildCampaignLearningView({
    learning: { name: "Winter", days: DAYS, kpi_config: KPI_CONFIG, active_benchmark, pending_benchmark: null },
    account: { platform: "meta_ads", currency_code: "USD" },
    rangeDays: 7,
    chartKpi: "cost_per_result",
  });

describe("what a learning tab shows", () => {
  test("the main number comes first and is not repeated", () => {
    expect(buildView(ACTIVE).kpis.map((kpi) => kpi.key)).toEqual(["cost_per_result", "ctr"]);
  });

  test("the active benchmark is the target, and only the chosen days are in the chart", () => {
    const view = buildView(ACTIVE);
    expect(view.kpis[0]).toMatchObject({ current: 25, benchmark: 50, status: "on_track" });
    expect(view.chartPoints).toHaveLength(7);
    expect(view.benchmarkIsDefault).toBe(false);
  });

  test("without a benchmark the target comes from the full history", () => {
    const view = buildView(null);
    expect(view.benchmarkIsDefault).toBe(true);
    expect(view.kpis[0].benchmark).toBe(25);
  });

  test("'New best' shows when 7 days beat the benchmark, until it was dismissed", () => {
    expect(buildView(ACTIVE).learningMode.newBest).toBe(true);
    expect(buildView({ ...ACTIVE, new_best_dismissed_until: dayAgo(-14) }).learningMode.newBest).toBe(false);
    expect(buildView({ ...ACTIVE, new_best_dismissed_until: dayAgo(1) }).learningMode.newBest).toBe(true);
  });
});

test("the campaign list compares each campaign with its own active benchmark", () => {
  const rows = [{ id: "c1", objective: "LEADS" }, { id: "c2", objective: "LEADS" }];
  const [first, second] = enrichCampaignRowsWithLearning(rows, DAYS, [{ campaign_id: "c1", values: { cost_per_result: 50 } }], "meta_ads");
  expect(first).toMatchObject({ primaryKpiKey: "cost_per_result", primaryKpiCurrent: 25, benchmarkValue: 50, gapStatus: "on_track", learningMode: "tracking" });
  expect(second).toMatchObject({ primaryKpiCurrent: null, benchmarkValue: null, gapStatus: null });
});
