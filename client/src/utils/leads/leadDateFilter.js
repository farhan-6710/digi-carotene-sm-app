import { endOfDay, format, isThisYear, isValid, parseISO } from "date-fns";

import { LEAD_DATE_PRESET_LABELS } from "@/constants/leads/leadList";
import { formatDays } from "@/utils/shared/periodUtils";

const toText = (date) => format(date, "yyyy-MM-dd");

// A period as the date filter of the lead list: "2026-11-01_2026-11-30"
export function toLeadDateRange({ from, to }) {
  return `${toText(from)}_${toText(to)}`;
}

// The first and last day of such a filter. null for a choice such as "this_month", and for a wrong date
export function readLeadDateRange(value) {
  const [first, last] = (value ?? "").split("_").map((day) => parseISO(day));
  return isValid(first) && isValid(last) ? { from: first, to: endOfDay(last) } : null;
}

// "This month", or "Nov 1 – Nov 30". The year only shows when it is another one: the filter button is narrow
export function formatLeadDateFilter(value) {
  const range = readLeadDateRange(value);
  if (!range) return LEAD_DATE_PRESET_LABELS[value];
  if (!isThisYear(range.from) || !isThisYear(range.to)) return formatDays(range);
  return `${format(range.from, "MMM d")} – ${format(range.to, "MMM d")}`;
}
