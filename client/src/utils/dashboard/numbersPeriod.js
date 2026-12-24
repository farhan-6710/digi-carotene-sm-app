import {
  differenceInCalendarDays, differenceInCalendarMonths, endOfMonth, format, isSameDay, startOfMonth, subDays, subMonths,
} from "date-fns";

import { formatPeriod } from "@/utils/shared/periodUtils";

// The days to compare a period with: { from, to }. Whole months are compared with the months before, and a month that
// still runs only until the same day. Other days are compared with as many days before them.
// Null when there is nothing to compare with: "All", or a period that has not begun
export function getDaysBefore(range, now = new Date()) {
  if (!range || range.from > now) return null;
  const { from, to } = range;
  const isOver = to <= now;

  if (isSameDay(from, startOfMonth(from)) && isSameDay(to, endOfMonth(to))) {
    const months = differenceInCalendarMonths(to, from) + 1;
    return { from: subMonths(from, months), to: isOver ? endOfMonth(subMonths(from, 1)) : subMonths(now, months) };
  }

  const end = isOver ? to : now;
  const days = differenceInCalendarDays(end, from) + 1;
  return { from: subDays(from, days), to: subDays(end, days) };
}

// "Nov 1 – Nov 24", or one day
export function formatShortDays({ from, to }) {
  const first = format(from, "MMM d");
  return isSameDay(from, to) ? first : `${first} – ${format(to, "MMM d")}`;
}

// The period at the end of a sentence: "this month", "in the last 3 months", "in December 2026"
export function periodInWords(period) {
  if (period.mode !== "period") return `in ${formatPeriod(period)}`;
  if (period.period === "last_3_months") return "in the last 3 months";
  return formatPeriod(period).toLowerCase();
}
