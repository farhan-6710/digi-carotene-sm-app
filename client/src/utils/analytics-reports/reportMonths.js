import { eachMonthOfInterval, format, subMonths } from "date-fns";

// Month bucket key like "2026-06" derived from a "YYYY-MM-DD" string.
export function getMonthKey(dateString) {
  return dateString.slice(0, 7);
}

// The last `count` months in order, up to this month
export function getRecentMonths(count) {
  return Array.from({ length: count }, (_, index) => {
    const date = subMonths(new Date(), count - 1 - index);
    return { key: format(date, "yyyy-MM"), label: format(date, "MMM") };
  });
}

export function getMonthsInRange(range) {
  const months = eachMonthOfInterval({
    start: range.from,
    end: range.to,
  });

  return months.map((date) => ({
    key: format(date, "yyyy-MM"),
    label: format(date, "MMM yyyy"),
  }));
}
