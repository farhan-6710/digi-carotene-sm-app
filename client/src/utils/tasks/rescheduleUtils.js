import { END_OF_DAY_TIME } from "@/constants/tasks/taskForm";

// A task stores one `due_at` timestamp. Forms and lists use a day in India such as "2026-12-20" and a time such as "5:00 PM"

const IST_OFFSET_MS = 330 * 60_000;
const DAY_MS = 86_400_000;
const LAST_MINUTE = "11:59 PM";

const pad = (value) => String(value).padStart(2, "0");

// `"2026-12-20"` + `"5:00 PM"` → the matching UTC timestamp
export function toTaskDueColumns(etaDate, etaTime) {
  const match = /^(\d{1,2}):(\d{2}) (AM|PM)$/.exec(etaTime);
  if (!match) throw new Error("Select a valid due time.");
  const [, hour, minute, period] = match;
  const hour24 = (Number(hour) % 12) + (period === "PM" ? 12 : 0);
  return {
    due_at: new Date(`${etaDate}T${pad(hour24)}:${minute}:00+05:30`).toISOString(),
    due_has_time: etaTime !== END_OF_DAY_TIME,
  };
}

// The timestamp as a day in India and a time
export function fromTaskDueAt(dueAt) {
  // Shift to IST, then read the UTC fields so the browser's own zone does not matter.
  const ist = new Date(new Date(dueAt).getTime() + IST_OFFSET_MS);
  const hour = ist.getUTCHours();
  return {
    eta_date: ist.toISOString().slice(0, 10),
    eta_time: `${hour % 12 || 12}:${pad(ist.getUTCMinutes())} ${hour < 12 ? "AM" : "PM"}`,
  };
}

// Today in India, such as "2026-12-28"
export const getToday = (now) => fromTaskDueAt(now).eta_date;

export const addDays = (date, days) => new Date(Date.parse(date) + days * DAY_MS).toISOString().slice(0, 10);

// Monday of the week that holds the day
export function weekStart(date) {
  const weekday = new Date(date).getUTCDay();
  return addDays(date, -((weekday + 6) % 7));
}

// How many days from today to a day such as "2026-12-28"
export const daysUntil = (date, now) => Math.round((Date.parse(date) - Date.parse(getToday(now))) / DAY_MS);

// An open task whose due time has passed
export function isTaskOverdue(task, now) {
  if (!task.eta_date || !task.eta_time || task.status === "done" || task.status === "cancelled") return false;
  return Date.parse(toTaskDueColumns(task.eta_date, task.eta_time).due_at) < now.getTime();
}

// New due date `days` from today: the same time of day, never already in the past
export function rescheduledDue(task, days, now) {
  const date = addDays(getToday(now), days);
  const times = [task.eta_time || END_OF_DAY_TIME, END_OF_DAY_TIME, LAST_MINUTE];
  const candidates = times.map((time) => toTaskDueColumns(date, time));
  return candidates.find((due) => Date.parse(due.due_at) > now.getTime()) ?? candidates.at(-1);
}
