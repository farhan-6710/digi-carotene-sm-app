// A day is text such as "2026-10-12", in UTC

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const getToday = () => new Date().toISOString().slice(0, 10);

export const toDay = (moment) => moment.slice(0, 10);

export function addDays(day, count) {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}

// "12 Oct", with the year when it is not this year
export function formatDay(iso) {
  const [year, month, day] = iso.split("-");
  const label = `${Number(day)} ${MONTHS[Number(month) - 1] ?? month}`;
  return year === getToday().slice(0, 4) ? label : `${label} ${year}`;
}

// How many different days have numbers
export const countDaysOfData = (rows) => new Set(rows.map((row) => toDay(row.metric_date))).size;

// The rows of the last days, and the day they end on: the newest one with numbers, not today. 0 days gives every row
export function filterRowsByRange(rows, rangeDays) {
  const today = getToday();
  const end = rows.map((row) => toDay(row.metric_date)).filter((day) => day <= today).sort().at(-1);
  if (!end) return { rows: [], end: null };

  const start = rangeDays > 0 ? addDays(end, 1 - rangeDays) : "";
  const isInRange = (day) => day >= start && day <= end;
  return { rows: rows.filter((row) => isInRange(toDay(row.metric_date))), end };
}

// Which day the chosen days count back from
export function rangeNote(end) {
  if (!end || end >= addDays(getToday(), -1)) return "Up to the newest day.";
  return `Up to ${formatDay(end)}, the last day with numbers.`;
}
