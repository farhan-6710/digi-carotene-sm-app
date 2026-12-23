export const TASK_STATUS_FILTERS = [
  "incomplete",
  "todo",
  "in_progress",
  "in_review",
  "waiting_on_client",
  "blocked",
  "done",
  "cancelled",
  "all",
];

export const TASK_STATUS_FILTER_PARAM = "status";

// Default shows unfinished work (every status except done and cancelled)
export const DEFAULT_TASK_STATUS_FILTER = "incomplete";

export const TASK_STATUS_FILTER_LABELS = {
  all: "All",
  todo: "To do",
  in_progress: "In progress",
  in_review: "In review",
  waiting_on_client: "Waiting on client",
  blocked: "Blocked",
  incomplete: "Open",
  done: "Done",
  cancelled: "Cancelled",
};
