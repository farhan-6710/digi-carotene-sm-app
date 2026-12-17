import type { DemographicBreakdown } from "@/features/growth-and-analytics/types/demographics";
import type { GrowthDateRange } from "@/features/growth-and-analytics/types/types";
import { getMetaSyncRange } from "@/features/growth-and-analytics/utils/meta/metaSyncRanges";

// Meta insights need an explicit range; "All time" falls back to the sync window.
export function resolveMetaInsightRange(range: GrowthDateRange) {
  if (range.from && range.to) return { from: range.from, to: range.to };
  const fallback = getMetaSyncRange();
  return { from: fallback.from, to: fallback.to };
}

// Keep a stable order; placement is exclusive so it never mixes with age/gender.
export function orderBreakdowns(breakdowns: DemographicBreakdown[]): DemographicBreakdown[] {
  if (breakdowns.includes("placement")) return ["placement"];
  return (["age", "gender"] as const).filter((item) => breakdowns.includes(item));
}
