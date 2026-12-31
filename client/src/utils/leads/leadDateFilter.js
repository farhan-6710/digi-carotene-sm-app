import { endOfDay, format, isThisYear, isValid, parseISO } from "date-fns";

import { LEAD_DATE_PRESET_LABELS } from "@/constants/leads/leadList";
import { DAY_MS } from "@/constants/shared/time";
import { istDateString, weekdayOfDate } from "@/utils/leads/istDate";
import { addDays } from "@/utils/shared/isoDay";
import { formatDateRange } from "@/utils/shared/periods";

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
  if (!isThisYear(range.from) || !isThisYear(range.to)) return formatDateRange(range);
  return `${format(range.from, "MMM d")} – ${format(range.to, "MMM d")}`;
}

// Start of an IST calendar day, `daysAhead` from today
export function istDayStart(now, daysAhead = 0) {
  return new Date(`${addDays(istDateString(now), daysAhead)}T00:00:00+05:30`);
}

// Earliest instant included by a date preset (IST calendar); null = no limit
export function datePresetStart(preset, now) {
  if (preset === "all") return null;
  if (preset === "last_30_days") return new Date(now.getTime() - 30 * DAY_MS);
  if (preset === "today") return istDayStart(now);
  const today = istDateString(now);
  if (preset === "this_week") {
    const daysSinceMonday = (weekdayOfDate(today) + 6) % 7;
    return istDayStart(now, -daysSinceMonday);
  }
  const dayOfMonth = Number(today.slice(8));
  return istDayStart(now, 1 - dayOfMonth);
}
