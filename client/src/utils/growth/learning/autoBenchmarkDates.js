export function toDateOnly(isoOrDate) {
  return isoOrDate.slice(0, 10);
}

export function addDays(dateStr, days) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function median(values) {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) {
    return (sorted[mid - 1] + sorted[mid]) / 2;
  }
  return sorted[mid];
}

// How many days of a window the platform was still learning
export function learningOverlapDays(start, end, learningDates) {
  if (learningDates.size === 0) return 0;
  let count = 0;
  let cursor = start;
  while (cursor <= end) {
    if (learningDates.has(cursor)) count += 1;
    cursor = addDays(cursor, 1);
  }
  return count;
}

// How many different days have numbers
export function countDaysOfData(dailyRows) {
  const dates = new Set(dailyRows.map((r) => toDateOnly(r.metric_date)));
  return dates.size;
}
