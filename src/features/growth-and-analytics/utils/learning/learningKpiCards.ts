import type {
  BenchmarkValues,
  CampaignKpiKey,
} from "@/features/growth-and-analytics/types/benchmarks";
import type { CampaignMetricRow } from "@/features/growth-and-analytics/types/campaigns";
import type { KpiCardView } from "@/features/growth-and-analytics/types/learning";
import {
  kpiDirection,
  kpiLabel,
} from "@/features/growth-and-analytics/utils/learning/defaultCampaignKpis";
import {
  computeFrequencyRangeGap,
  computeGap,
  frequencyRangeMid,
  gapToStatus,
  readFrequencyRange,
} from "@/features/growth-and-analytics/utils/learning/gapStatus";
import {
  kpisFromMetricRows,
  readKpiValue,
} from "@/features/growth-and-analytics/utils/learning/kpiFromMetrics";

export function sparklineForKpi(
  dailyRows: CampaignMetricRow[],
  key: CampaignKpiKey,
  days: number,
): number[] {
  const sorted = [...dailyRows].sort((a, b) => a.date.localeCompare(b.date));
  const recent = sorted.slice(-days);
  return recent.map((row) => {
    const values = kpisFromMetricRows([row]);
    return readKpiValue(values, key) ?? 0;
  });
}

export function buildKpiCard(input: {
  key: CampaignKpiKey;
  primary: boolean;
  currentRows: CampaignMetricRow[];
  allDailyRows: CampaignMetricRow[];
  targets: BenchmarkValues | null;
  isDefault: boolean;
  minResults: number;
}): KpiCardView {
  const direction = kpiDirection(input.key);
  const currentValues = kpisFromMetricRows(input.currentRows);
  const current = readKpiValue(currentValues, input.key);
  const volumeOk =
    input.currentRows.reduce((s, r) => s + r.conversions, 0) >=
    input.minResults;

  let benchmarkValue: number | null;
  let benchmarkMin: number | null = null;
  let benchmarkMax: number | null = null;
  let gap: number | null = null;

  if (input.key === "frequency" && input.targets) {
    const range = readFrequencyRange(input.targets);
    benchmarkMin = range?.min ?? null;
    benchmarkMax = range?.max ?? null;
    benchmarkValue = frequencyRangeMid(range);
    if (current !== null && range) {
      gap = computeFrequencyRangeGap(current, range.min, range.max);
    }
  } else {
    benchmarkValue = input.targets
      ? readKpiValue(input.targets, input.key)
      : null;
    if (current !== null && benchmarkValue !== null) {
      gap = computeGap(current, benchmarkValue, direction);
    }
  }

  const hasTarget = benchmarkValue !== null;
  const status = hasTarget
    ? gapToStatus(gap, volumeOk || input.isDefault)
    : "not_enough_data";

  return {
    key: input.key,
    label: kpiLabel(input.key),
    primary: input.primary,
    direction,
    current,
    benchmark: benchmarkValue,
    benchmarkIsDefault: input.isDefault && hasTarget,
    benchmarkMin,
    benchmarkMax,
    gap,
    status,
    volumeOk,
    sparkline: sparklineForKpi(input.allDailyRows, input.key, 14),
  };
}
