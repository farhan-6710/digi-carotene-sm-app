import type { TaskPriority } from "@/features/tasks-management/types/types";

/** Open statuses for the dashboard needs-attention list. */
export const TASK_DIGEST_OPEN_STATUSES = ["pending", "in_progress"] as const;

/** Priority rank for the dashboard needs-attention sort (high first). */
export const TASK_WORK_PRIORITY_RANK: Record<TaskPriority, number> = {
  low: 0,
  medium: 1,
  high: 2,
};
