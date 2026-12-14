import { MOVE_TARGETS } from "@/features/tasks-management/constants/myTasks";
import type { MoveTargetId } from "@/features/tasks-management/types/myTasks";
import type { Task } from "@/features/tasks-management/types/types";
import { fromTaskDueAt, toTaskDueColumns, type TaskDueColumns } from "@/features/tasks-management/utils/taskDueUtils";

const DAY_MS = 86_400_000;
const END_OF_DAY = "7:00 PM";
const LAST_MINUTE = "11:59 PM";

export function isTaskOverdue(task: Pick<Task, "eta_date" | "eta_time" | "status">, now: Date): boolean {
  if (!task.eta_date || !task.eta_time || task.status === "done" || task.status === "cancelled") return false;
  return Date.parse(toTaskDueColumns(task.eta_date, task.eta_time).due_at) < now.getTime();
}

/** New due date for a move: the same time of day, never already in the past. */
export function rescheduledDue(task: Task, target: MoveTargetId, now: Date): TaskDueColumns {
  const days = MOVE_TARGETS.find((item) => item.id === target)?.days ?? 0;
  const date = fromTaskDueAt(new Date(now.getTime() + days * DAY_MS).toISOString()).eta_date;

  const times = [task.eta_time || END_OF_DAY, END_OF_DAY, LAST_MINUTE];
  const candidates = times.map((time) => toTaskDueColumns(date, time));
  return candidates.find((due) => Date.parse(due.due_at) > now.getTime()) ?? candidates[candidates.length - 1];
}
