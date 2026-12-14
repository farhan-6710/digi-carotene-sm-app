export const TASK_STATUS_FILTERS = [
  "all",
  "todo",
  "in_progress",
  "incomplete",
  "done",
] as const;

export type TaskStatusFilterId = (typeof TASK_STATUS_FILTERS)[number];

export const TASK_STATUS_FILTER_PARAM = "status";

/** Default shows unfinished work (to do + in progress). */
export const DEFAULT_TASK_STATUS_FILTER: TaskStatusFilterId = "incomplete";

export const TASK_STATUS_FILTER_LABELS: Record<TaskStatusFilterId, string> = {
  all: "All",
  todo: "To do",
  in_progress: "In progress",
  incomplete: "Incomplete",
  done: "Done",
};
