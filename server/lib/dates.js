export const DAY_MS = 24 * 60 * 60 * 1000;

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// True for a day such as "2026-12-31"
export const isDate = (value) => DATE_PATTERN.test(value);

// True for a day that is also in the calendar, so not "2026-02-31"
export function isCalendarDate(value) {
  if (!isDate(value)) return false;
  const day = new Date(value);
  return !Number.isNaN(day.getTime()) && day.toISOString().startsWith(value);
}

const EXACT_TIME_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;

// True for an exact time as JavaScript writes it, such as "2026-12-31T18:30:00.000Z"
export const isExactTime = (value) => EXACT_TIME_PATTERN.test(value) && !Number.isNaN(Date.parse(value));

// A day as people read it: "2026-12-31" becomes "31 Dec 2026"
export function formatDay(day) {
  const month = new Date(day).toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
  return `${Number(day.slice(8))} ${month} ${day.slice(0, 4)}`;
}
