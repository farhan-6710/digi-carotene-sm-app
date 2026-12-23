import { kpiDirection, kpiLabel } from "@/utils/growth/learning/defaultCampaignKpis";
import { compareWithTarget, gapToStatus } from "@/utils/growth/learning/gapStatus";
import { kpisFromMetricRows, readKpiValue, totalResults } from "@/utils/growth/learning/kpiFromMetrics";

// One KPI card: the current value, its target and how far it is from it. A default target needs no minimum of results
export function buildKpiCard({ key, primary, currentRows, targets, isDefault, minResults }) {
  const direction = kpiDirection(key);
  const current = readKpiValue(kpisFromMetricRows(currentRows), key);
  const { range, target, gap } = compareWithTarget(key, current, targets, direction);
  const hasEnoughResults = isDefault || totalResults(currentRows) >= minResults;

  return {
    key,
    label: kpiLabel(key),
    primary,
    direction,
    current,
    benchmark: target,
    benchmarkIsDefault: isDefault && target !== null,
    benchmarkMin: range?.min ?? null,
    benchmarkMax: range?.max ?? null,
    gap,
    status: target === null ? "not_enough_data" : gapToStatus(gap, hasEnoughResults),
  };
}
