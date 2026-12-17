export const TASK_STATUSES = [
  "todo",
  "in_progress",
  "in_review",
  "waiting_on_client",
  "blocked",
  "done",
  "cancelled",
] as const;

/** Every status except done and cancelled: the columns of the My Tasks board. */
export const OPEN_TASK_STATUSES = TASK_STATUSES.filter((status) => status !== "done" && status !== "cancelled");

export const TASK_STATUS_LABELS: Record<(typeof TASK_STATUSES)[number], string> = {
  todo: "To do",
  in_progress: "In progress",
  in_review: "In review",
  waiting_on_client: "Waiting on client",
  blocked: "Blocked",
  done: "Done",
  cancelled: "Cancelled",
};

/** Badge colours by status, from the `--status-*` tokens (DESIGN.md). */
export const TASK_STATUS_BADGE_CLASS: Record<(typeof TASK_STATUSES)[number], string> = {
  todo: "bg-muted text-muted-foreground",
  in_progress: "bg-status-scheduled/15 text-status-scheduled",
  in_review: "bg-status-sent-for-approval/15 text-status-sent-for-approval",
  waiting_on_client: "bg-status-approved/15 text-status-approved",
  blocked: "bg-destructive/10 text-destructive",
  done: "bg-status-done/15 text-status-done",
  cancelled: "bg-muted text-muted-foreground line-through",
};
