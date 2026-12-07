import { eachMonthOfInterval, format, subMonths } from "date-fns";

import type { AnalyticsResolvedDateRange } from "@/features/analytics/types/types";

/** Month bucket key like "2026-06" derived from a "YYYY-MM-DD" string. */
export function getMonthKey(dateString: string): string {
  return dateString.slice(0, 7);
}

/** Ordered list of the last `count` months ending at the reference month. */
export function getRecentMonths(
  count: number,
  referenceDate = new Date(),
): { key: string; label: string }[] {
  return Array.from({ length: count }, (_, index) => {
    const date = subMonths(referenceDate, count - 1 - index);
    return { key: format(date, "yyyy-MM"), label: format(date, "MMM") };
  });
}

export function getMonthsInRange(
  range: AnalyticsResolvedDateRange,
): { key: string; label: string }[] {
  const months = eachMonthOfInterval({
    start: range.from,
    end: range.to,
  });

  return months.map((date) => ({
    key: format(date, "yyyy-MM"),
    label: format(date, "MMM yyyy"),
  }));
}
