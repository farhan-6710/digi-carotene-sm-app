import { format, isSameDay, parseISO } from "date-fns";

const formatDay = (date) => format(date, "MMM d, yyyy");

// "Mar 1, 2026 – Mar 5, 2026", or one day
export function formatReportRange(range) {
  if (!range) return "Select date range";
  if (isSameDay(range.from, range.to)) return formatDay(range.from);
  return `${formatDay(range.from)} – ${formatDay(range.to)}`;
}

export const formatReportTableDate = (dateValue) => formatDay(parseISO(dateValue));

export function formatPostedOn(postedDate, postedTime) {
  if (!postedDate || !postedTime) return "—";
  return `${formatReportTableDate(postedDate)} · ${postedTime}`;
}
