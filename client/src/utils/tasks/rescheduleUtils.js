import { fromTaskDueAt, toTaskDueColumns } from "@/utils/tasks/taskDueUtils";

const DAY_MS = 86_400_000;
const END_OF_DAY = "7:00 PM";
const LAST_MINUTE = "11:59 PM";

// An open task whose due time has passed
export function isTaskOverdue(task, now) {
  if (!task.eta_date || !task.eta_time || task.status === "done" || task.status === "cancelled") return false;
  return Date.parse(toTaskDueColumns(task.eta_date, task.eta_time).due_at) < now.getTime();
}

// New due date `days` from today: the same time of day, never already in the past
export function rescheduledDue(task, days, now) {
  const date = fromTaskDueAt(new Date(now.getTime() + days * DAY_MS).toISOString()).eta_date;

  const times = [task.eta_time || END_OF_DAY, END_OF_DAY, LAST_MINUTE];
  const candidates = times.map((time) => toTaskDueColumns(date, time));
  return candidates.find((due) => Date.parse(due.due_at) > now.getTime()) ?? candidates[candidates.length - 1];
}

// How many days from today in India to a picked day such as "2026-12-28"
export function daysUntil(date, now) {
  const today = fromTaskDueAt(now.toISOString()).eta_date;
  return Math.round((Date.parse(date) - Date.parse(today)) / DAY_MS);
}
