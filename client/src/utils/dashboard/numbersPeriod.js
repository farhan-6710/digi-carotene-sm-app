import {
  differenceInCalendarDays, differenceInCalendarMonths, endOfMonth, format, isSameDay, startOfMonth, subDays, subMonths,
} from "date-fns";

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

// "December" in January
export const getPreviousMonthName = (now) => format(subMonths(now, 1), "MMMM");

// The new leads of the period against the days before it: what changed, and how many there were then
export function describeNewLeads(leadCounts, { range }, now) {
  const daysBefore = getDaysBefore(range, now);
  if (!leadCounts) return {};
  if (!daysBefore) return { description: range ? "Not begun yet" : "All leads so far" };

  const before = leadCounts.new_leads_before;
  const description = `${before} (${formatShortDays(daysBefore)})`;
  const percent = getChangePercent(leadCounts.new_leads, before);
  if (!percent) return { description: `Before: ${description}` };
  return {
    change: { text: `${Math.abs(percent)}%`, isGood: percent > 0, direction: percent > 0 ? "up" : "down" },
    description: `from ${description}`,
  };
}
