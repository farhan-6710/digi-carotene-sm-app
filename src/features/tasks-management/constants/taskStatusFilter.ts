export const TASK_STATUS_FILTERS = [
  "all",
  "todo",
  "in_progress",
  "in_review",
  "waiting_on_client",
  "blocked",
  "incomplete",
  "done",
  "cancelled",
] as const;

export type TaskStatusFilterId = (typeof TASK_STATUS_FILTERS)[number];

export const TASK_STATUS_FILTER_PARAM = "status";

/** Default shows unfinished work (every status except done and cancelled). */
export const DEFAULT_TASK_STATUS_FILTER: TaskStatusFilterId = "incomplete";

export const TASK_STATUS_FILTER_LABELS: Record<TaskStatusFilterId, string> = {
  all: "All",
  todo: "To do",
  in_progress: "In progress",
  in_review: "In review",
  waiting_on_client: "Waiting on client",
  blocked: "Blocked",
  incomplete: "Incomplete",
  done: "Done",
  cancelled: "Cancelled",
};

