import type { TaskPriority } from "@/features/tasks-management/types/types";

/** Open statuses for the dashboard needs-attention list. */
export const TASK_DIGEST_OPEN_STATUSES = ["todo", "in_progress", "in_review", "waiting_on_client", "blocked"] as const;

/** Priority rank for the dashboard needs-attention sort (high first). */
export const TASK_WORK_PRIORITY_RANK: Record<TaskPriority, number> = {
  low: 0,
  medium: 1,
  high: 2,
};
