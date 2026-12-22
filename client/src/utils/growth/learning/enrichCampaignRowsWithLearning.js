import { LEARNING_MIN_HISTORY_DAYS } from "@/constants/growth/learning/campaignLearning";
import { countDaysOfData } from "@/utils/growth/learning/autoBenchmarkDates";
import { defaultKpisForCampaign, kpiLabel } from "@/utils/growth/learning/defaultCampaignKpis";
import {
  computeFrequencyRangeGap,
  computeGap,
  frequencyRangeMid,
  gapToStatus,
  readFrequencyRange,
} from "@/utils/growth/learning/gapStatus";
import { idealBenchmarkValues } from "@/utils/growth/learning/idealBenchmark";
import { kpisFromMetricRows, readKpiValue } from "@/utils/growth/learning/kpiFromMetrics";

export function enrichCampaignRowsWithLearning(rows, metrics, benchmarks, platform) {
  const byCampaign = new Map();
  for (const row of metrics) {
    const list = byCampaign.get(row.campaign_id) ?? [];
    list.push(row);
    byCampaign.set(row.campaign_id, list);
  }

  const benchByCampaign = new Map(
    benchmarks.map((b) => [b.campaign_id, b]),
  );

  return rows.map((row) => {
    const campaignMetrics = byCampaign.get(row.id) ?? [];
    const benchmark = benchByCampaign.get(row.id) ?? null;
    const defaults = defaultKpisForCampaign(platform, row.objective);
    const primaryKpi = defaults.primary_kpi;
    const direction = defaults.primary_direction;
    const currentValues = kpisFromMetricRows(campaignMetrics);
    const current = readKpiValue(currentValues, primaryKpi);
    const defaultValues = benchmark
      ? null
      : idealBenchmarkValues(campaignMetrics, [primaryKpi]);
    const targets = benchmark?.values ?? defaultValues;
    let benchmarkValue;
    let gap = null;
    if (primaryKpi === "frequency" && targets) {
      const range = readFrequencyRange(targets);
      benchmarkValue = frequencyRangeMid(range);
      if (current !== null && range) {
        gap = computeFrequencyRangeGap(current, range.min, range.max);
      }
    } else {
      benchmarkValue = targets ? readKpiValue(targets, primaryKpi) : null;
      if (current !== null && benchmarkValue !== null) {
        gap = computeGap(current, benchmarkValue, direction);
      }
    }
    const volumeOk =
      campaignMetrics.reduce((s, r) => s + r.conversions, 0) >= 10;
    const gapStatus =
      benchmark || benchmarkValue !== null
        ? gapToStatus(gap, volumeOk)
        : null;
    const days = countDaysOfData(campaignMetrics);
    const learningMode = benchmark
      ? "tracking"
      : days < LEARNING_MIN_HISTORY_DAYS
        ? "collecting"
        : "collecting";

    return {
      ...row,
      primaryKpiCurrent: current,
      primaryKpiKey: primaryKpi,
      primaryKpiLabel: kpiLabel(primaryKpi),
      benchmarkValue,
      gap,
      gapStatus,
      learningMode,
    };
  });
}
