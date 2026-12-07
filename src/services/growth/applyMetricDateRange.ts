import type { GrowthDateRange } from "@/features/growth-and-analytics/types/types";
import type { DateFilterQuery } from "@/features/growth-and-analytics/types/dateFilterQuery";

/** Apply optional from/to bounds on a date column. Returns the same builder type. */
export function applyMetricDateRange<T extends DateFilterQuery<T>>(
  query: T,
  range: GrowthDateRange,
  column: string,
): T {
  let next = query;
  if (range.from) next = next.gte(column, range.from);
  if (range.to) next = next.lte(column, range.to);
  return next;
}
