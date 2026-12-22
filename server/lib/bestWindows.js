// The best periods of an automatic benchmark. We use the first and the last day: { start, end }.
// Postgres stores a range whose end is not included, such as [2026-10-12,2026-10-19) for 12 to 18 October

function addDays(day, count) {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}

// Read a stored range. Null when it is not a range with a start and an end
export function readBestWindow(range) {
  const [, start, endExclusive] = range.match(/[[(]\s*([^,\s]+)\s*,\s*([^)\]\s]+)\s*[)\]]/) ?? [];
  return start && endExclusive ? { start, end: addDays(endExclusive, -1) } : null;
}

// Write a period as a range to store
export const toStoredWindow = ({ start, end }) => `[${start},${addDays(end, 1)})`;
