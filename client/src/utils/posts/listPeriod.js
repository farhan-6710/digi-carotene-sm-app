import { addWeeks, endOfWeek, startOfWeek } from "date-fns";

const MONDAY_FIRST = { weekStartsOn: 1 };

// The days of a period chosen above the list, { from, to }: a week, or own dates
export function toListRange(period, now = new Date()) {
  if (period.mode === "range") return { from: period.from, to: period.to };
  const dayOfWeek = period.period === "next_week" ? addWeeks(now, 1) : now;
  return { from: startOfWeek(dayOfWeek, MONDAY_FIRST), to: endOfWeek(dayOfWeek, MONDAY_FIRST) };
}

// The day that stands for a month in the address: today in this month, else the first
export function toMonthDay(year, month, now = new Date()) {
  const firstDay = new Date(year, month - 1, 1);
  const isThisMonth = firstDay.getFullYear() === now.getFullYear() && firstDay.getMonth() === now.getMonth();
  return isThisMonth ? now : firstDay;
}
