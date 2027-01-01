import {
  differenceInCalendarDays, differenceInCalendarMonths, endOfMonth, format, isSameDay, startOfMonth, subDays, subMonths,
} from "date-fns";

import { TREND_DAYS } from "@/constants/dashboard/dashboard";
import { getChangePercent } from "@/utils/results/social-media/comparePeriods";
import { formatPeriod } from "@/utils/shared/periods";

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

// Own dates are short, so that they fit on the card: "Dec 1 – Dec 7"
export const getPeriodNote = ({ period, range }) =>
  period.mode === "range" ? formatShortDays(range) : formatPeriod(period);

// How much the new leads of the period changed against the days before it. Undefined when nothing can be compared
export function getNewLeadsChange(leadCounts, { range }, now) {
  if (!leadCounts || !getDaysBefore(range, now)) return undefined;
  const percent = getChangePercent(leadCounts.new_leads, leadCounts.new_leads_before);
  if (!percent) return undefined;
  return { text: `${Math.abs(percent)}%`, isGood: percent > 0, direction: percent > 0 ? "up" : "down" };
}

// In words what the line of new leads shows. points: from getLeadsPerDay
export function describeLeadsLine(points, { range }, now) {
  const total = points.reduce((sum, { value }) => sum + value, 0);
  const days = range && range.to < now ? `${TREND_DAYS} days to ${points.at(-1).label}` : `the last ${TREND_DAYS} days`;
  return `${total} in ${days}`;
}
