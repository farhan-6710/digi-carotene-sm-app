import { BENCHMARK_DEFAULT_MIN_RESULTS } from "@/constants/growth/learning/learning";
import { defaultKpisForCampaign } from "@/utils/growth/learning/defaultCampaignKpis";
import { compareWithTarget, gapToStatus } from "@/utils/growth/learning/gapStatus";
import { idealBenchmarkValues } from "@/utils/growth/learning/idealBenchmark";
import { kpisFromMetricRows, readKpiValue, totalResults } from "@/utils/growth/learning/kpiFromMetrics";

// Add to each campaign its main KPI and how far it is from its benchmark, or from the default target without one
export function enrichCampaignRowsWithLearning(rows, metrics, benchmarks, platform) {
  return rows.map((row) => {
    const days = metrics.filter((day) => day.campaign_id === row.id);
    const benchmark = benchmarks.find((one) => one.campaign_id === row.id);
    const { primary_kpi, primary_direction } = defaultKpisForCampaign(platform, row.objective);

    const current = readKpiValue(kpisFromMetricRows(days), primary_kpi);
    const targets = benchmark?.values ?? idealBenchmarkValues(days, [primary_kpi]);
    const { target, gap } = compareWithTarget(primary_kpi, current, targets, primary_direction);
    const hasEnoughResults = totalResults(days) >= BENCHMARK_DEFAULT_MIN_RESULTS;

    return {
      ...row,
      primaryKpiCurrent: current,
      primaryKpiKey: primary_kpi,
      benchmarkValue: target,
      gap,
      gapStatus: benchmark || target !== null ? gapToStatus(gap, hasEnoughResults) : null,
      learningMode: benchmark ? "tracking" : "collecting",
    };
  });
}
