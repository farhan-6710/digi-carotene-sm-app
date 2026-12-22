const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// True for a day such as "2026-12-31"
export const isDate = (value) => DATE_PATTERN.test(value);

// True for a day that is also in the calendar, so not "2026-02-31"
export function isCalendarDate(value) {
  if (!isDate(value)) return false;
  const day = new Date(value);
  return !Number.isNaN(day.getTime()) && day.toISOString().startsWith(value);
}
