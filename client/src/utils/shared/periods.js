import { endOfDay, endOfMonth, format, isSameDay, startOfDay, startOfMonth, subMonths } from "date-fns";

import { PERIOD_PRESETS } from "@/constants/shared/periods";

const wholeMonth = (date) => ({ from: startOfMonth(date), to: endOfMonth(date) });

// The first and last day of a period, or null for "All"
export function getPeriodRange(period, today = new Date()) {
  if (period.mode === "all") return null;
  if (period.mode === "range") return { from: startOfDay(period.from), to: endOfDay(period.to) };
  if (period.mode === "month") return wholeMonth(new Date(period.year, period.month - 1, 1));
  if (period.period === "this_month") return wholeMonth(today);
  if (period.period === "last_month") return wholeMonth(subMonths(today, 1));

  // The last 3 months end with this month, future posts included
  return { from: startOfMonth(subMonths(today, 2)), to: endOfMonth(today) };
}

// True when both are the same quick choice. Months and dates are never a quick choice
export function isSamePreset(preset, period) {
  return preset.mode === period?.mode && preset.period === period?.period;
}

// "Dec 1, 2026 – Dec 7, 2026", or one day
export function formatDateRange({ from, to }) {
  const first = format(from, "MMM d, yyyy");
  return isSameDay(from, to) ? first : `${first} – ${format(to, "MMM d, yyyy")}`;
}

// The period in words: "Last month", "December 2026", "Dec 1, 2026 – Dec 7, 2026"
export function formatPeriod(period, presets = PERIOD_PRESETS) {
  if (period.mode === "range") return formatDateRange(period);
  if (period.mode === "month") return format(new Date(period.year, period.month - 1, 1), "MMMM yyyy");
  return presets.find((preset) => isSamePreset(preset.value, period))?.label;
}
