import { format, parseISO } from "date-fns";

export function toReportDateString(date) {
  return format(date, "yyyy-MM-dd");
}

export function formatReportDateRangeLabel(from, to) {
  if (!from) {
    return "Select date range";
  }

  if (!to) {
    return format(from, "MMM d, yyyy");
  }

  if (format(from, "yyyy-MM-dd") === format(to, "yyyy-MM-dd")) {
    return format(from, "MMM d, yyyy");
  }

  return `${format(from, "MMM d, yyyy")} – ${format(to, "MMM d, yyyy")}`;
}

export function formatReportTableDate(dateValue) {
  return format(parseISO(dateValue), "MMM d, yyyy");
}

export function formatPostedOn(postedDate, postedTime) {
  if (!postedDate || !postedTime) {
    return "—";
  }

  return `${formatReportTableDate(postedDate)} · ${postedTime}`;
}
