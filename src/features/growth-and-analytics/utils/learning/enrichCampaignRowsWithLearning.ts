import { LEARNING_MIN_HISTORY_DAYS } from "@/features/growth-and-analytics/constants/learning/campaignLearning";
import type { CampaignBenchmark } from "@/features/growth-and-analytics/types/benchmarks";
import type {
  CampaignMetricRow,
  CampaignRow,
} from "@/features/growth-and-analytics/types/campaigns";
import type { GapStatus, LearningModeState } from "@/features/growth-and-analytics/types/learning";
import { countDaysOfData } from "@/features/growth-and-analytics/utils/learning/autoBenchmarkDates";
import { defaultKpisForCampaign, kpiLabel } from "@/features/growth-and-analytics/utils/learning/defaultCampaignKpis";
import {
  computeFrequencyRangeGap,
  computeGap,
  frequencyRangeMid,
  gapToStatus,
  readFrequencyRange,
} from "@/features/growth-and-analytics/utils/learning/gapStatus";
import { idealBenchmarkValues } from "@/features/growth-and-analytics/utils/learning/idealBenchmark";
import { kpisFromMetricRows, readKpiValue } from "@/features/growth-and-analytics/utils/learning/kpiFromMetrics";

export function enrichCampaignRowsWithLearning(
  rows: CampaignRow[],
  metrics: CampaignMetricRow[],
  benchmarks: CampaignBenchmark[],
  platform: CampaignBenchmark["platform"],
): CampaignRow[] {
  const byCampaign = new Map<string, CampaignMetricRow[]>();
  for (const row of metrics) {
    const list = byCampaign.get(row.campaignId) ?? [];
    list.push(row);
    byCampaign.set(row.campaignId, list);
  }

  const benchByCampaign = new Map(
    benchmarks.map((b) => [b.campaignId, b] as const),
  );

  return rows.map((row) => {
    const campaignMetrics = byCampaign.get(row.id) ?? [];
    const benchmark = benchByCampaign.get(row.id) ?? null;
    const defaults = defaultKpisForCampaign(platform, row.objective);
    const primaryKpi = defaults.primaryKpi;
    const direction = defaults.primaryDirection;
    const currentValues = kpisFromMetricRows(campaignMetrics);
    const current = readKpiValue(currentValues, primaryKpi);
    const defaultValues = benchmark
      ? null
      : idealBenchmarkValues(campaignMetrics, [primaryKpi]);
    const targets = benchmark?.values ?? defaultValues;
    let benchmarkValue: number | null;
    let gap: number | null = null;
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
    const gapStatus: GapStatus | null =
      benchmark || benchmarkValue !== null
        ? gapToStatus(gap, volumeOk)
        : null;
    const days = countDaysOfData(campaignMetrics);
    const learningMode: LearningModeState = benchmark
      ? "tracking"
      : days < LEARNING_MIN_HISTORY_DAYS
        ? "collecting"
        : "collecting";

    return {
      ...row,
      primaryKpiCurrent: current,
      primaryKpiLabel: kpiLabel(primaryKpi),
      benchmarkValue,
      gap,
      gapStatus,
      learningMode,
    };
  });
}
