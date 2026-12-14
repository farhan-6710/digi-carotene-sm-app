/** Tasks store one `due_at` timestamp; forms and lists use an IST date and time label. */

const IST_OFFSET_MINUTES = 330;
const MINUTE_MS = 60_000;
/** A due time of 7:00 PM means "end of day", not a chosen time. */
const END_OF_DAY_TIME = "7:00 PM";

export type TaskDueColumns = { due_at: string; due_has_time: boolean };

const pad = (value: number) => String(value).padStart(2, "0");

/** `"2026-12-20"` + `"5:00 PM"` → the matching UTC timestamp. */
export function toTaskDueColumns(etaDate: string, etaTime: string): TaskDueColumns {
  const match = /^(\d{1,2}):(\d{2}) (AM|PM)$/.exec(etaTime);
  if (!match) throw new Error("Select a valid due time.");
  const [, hour, minute, period] = match;
  const hour24 = (Number(hour) % 12) + (period === "PM" ? 12 : 0);
  return {
    due_at: new Date(`${etaDate}T${pad(hour24)}:${minute}:00+05:30`).toISOString(),
    due_has_time: etaTime !== END_OF_DAY_TIME,
  };
}

export function fromTaskDueAt(dueAt: string): { eta_date: string; eta_time: string } {
  // Shift to IST, then read the UTC fields so the browser's own zone does not matter.
  const ist = new Date(new Date(dueAt).getTime() + IST_OFFSET_MINUTES * MINUTE_MS);
  const hour = ist.getUTCHours();
  return {
    eta_date: ist.toISOString().slice(0, 10),
    eta_time: `${hour % 12 || 12}:${pad(ist.getUTCMinutes())} ${hour < 12 ? "AM" : "PM"}`,
  };
}
