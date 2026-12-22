// A day as people read it: "2026-12-31" becomes "31 Dec 2026"
export function formatDay(day) {
  const month = new Date(day).toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
  return `${Number(day.slice(8))} ${month} ${day.slice(0, 4)}`;
}
