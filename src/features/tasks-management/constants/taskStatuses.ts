export const TASK_STATUSES = [
  "todo",
  "in_progress",
  "in_review",
  "waiting_on_client",
  "blocked",
  "done",
  "cancelled",
] as const;

export const TASK_STATUS_LABELS: Record<(typeof TASK_STATUSES)[number], string> = {
  todo: "To do",
  in_progress: "In progress",
  in_review: "In review",
  waiting_on_client: "Waiting on client",
  blocked: "Blocked",
  done: "Done",
  cancelled: "Cancelled",
};
