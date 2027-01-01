import {
  differenceInCalendarDays, differenceInCalendarMonths, endOfMonth, format, isSameDay, startOfMonth, subDays, subMonths,
} from "date-fns";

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

// The days before the period in words, for "2 more than …". A month that still runs is compared until the same day
function describeDaysBefore({ from, to }, now) {
  if (isSameDay(from, startOfMonth(from)) && isSameDay(to, endOfMonth(to))) {
    const months = differenceInCalendarMonths(to, from) + 1;
    if (months > 1) return `the ${months} months before`;
    return to > now ? "a month ago" : "the month before";
  }
  const days = differenceInCalendarDays(to < now ? to : now, from) + 1;
  return days === 1 ? "the day before" : `the ${days} days before`;
}

// The new leads of the period against the days before it: a badge with the difference, or else one quiet sentence
export function compareNewLeads(leadCounts, { range }, now) {
  if (!getDaysBefore(range, now)) return { description: "Nothing to compare with" };
  const difference = leadCounts.new_leads - leadCounts.new_leads_before;
  const daysBefore = describeDaysBefore(range, now);
  if (difference === 0) return { description: `Same as ${daysBefore}` };
  if (difference > 0) return { badges: [{ text: `${difference} more than ${daysBefore}`, color: "success" }] };
  return { badges: [{ text: `${-difference} fewer than ${daysBefore}`, color: "warning" }] };
}
