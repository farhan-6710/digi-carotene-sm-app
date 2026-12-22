import {
  eachWeekOfInterval,
  endOfMonth,
  format,
  getDate,
  startOfMonth,
} from "date-fns";

export function toCalendarParts(date) {
  return {
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    date: date.getDate(),
  };
}

export function isSameCalendarDay(a, year, month, date) {
  return (
    a.getFullYear() === year &&
    a.getMonth() + 1 === month &&
    a.getDate() === date
  );
}

export function getDayLabel(year, month, date) {
  return format(new Date(year, month - 1, date), "EEE");
}

export function buildMonthWeeks(year, month) {
  const monthStart = startOfMonth(new Date(year, month - 1, 1));
  const monthEnd = endOfMonth(monthStart);
  const monthName = format(monthStart, "MMMM");

  const weekStarts = eachWeekOfInterval(
    { start: monthStart, end: monthEnd },
    { weekStartsOn: 1 },
  );

  return weekStarts.map((weekStart, weekIndex) => {
    const dates = Array.from({ length: 7 }, (_, dayIndex) => {
      const cellDate = new Date(weekStart);
      cellDate.setDate(cellDate.getDate() + dayIndex);

      if (
        cellDate.getFullYear() !== year ||
        cellDate.getMonth() !== month - 1
      ) {
        return 0;
      }

      return getDate(cellDate);
    });

    const validDates = dates.filter((value) => value > 0);
    const range =
      validDates.length > 0
        ? `${monthName} ${validDates[0]} to ${monthName} ${validDates.at(-1)}`
        : "";

    return {
      label: `Week ${weekIndex + 1}`,
      range,
      dates,
    };
  });
}

export function formatMonthDayLabel(year, month, date) {
  return format(new Date(year, month - 1, date), "MMMM d");
}
