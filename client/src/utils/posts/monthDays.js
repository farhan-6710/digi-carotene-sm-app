import { format, lastDayOfMonth } from "date-fns";

// The first and last day of a month, for `from` and `to` of a list of posts
export function getMonthDays(year, month) {
  const firstDay = new Date(year, month - 1, 1);
  return { from: format(firstDay, "yyyy-MM-dd"), to: format(lastDayOfMonth(firstDay), "yyyy-MM-dd") };
}
