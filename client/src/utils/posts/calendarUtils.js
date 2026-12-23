import { eachDayOfInterval, endOfMonth, endOfWeek, isSameMonth, startOfWeek } from "date-fns";

const MONDAY_FIRST = { weekStartsOn: 1 };

// The weeks of a month, Monday first. Each has seven days, null for those of another month
export function buildMonthWeeks(year, month) {
  const firstDay = new Date(year, month - 1, 1);
  const days = eachDayOfInterval({
    start: startOfWeek(firstDay, MONDAY_FIRST),
    end: endOfWeek(endOfMonth(firstDay), MONDAY_FIRST),
  }).map((day) => (isSameMonth(day, firstDay) ? day : null));

  return Array.from({ length: days.length / 7 }, (_, week) => days.slice(week * 7, week * 7 + 7));
}
