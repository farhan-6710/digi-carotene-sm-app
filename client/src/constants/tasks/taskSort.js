export const TASK_SORT_PARAM = "sort";
export const DEFAULT_TASK_SORT = "eta_asc";

export const TASK_SORT_LABELS = {
  eta_asc: "Due first",
  eta_desc: "Due last",
  priority_desc: "High priority first",
  priority_asc: "Low priority first",
  title_asc: "Task name, A to Z",
  newest: "Newest first",
  oldest: "Oldest first",
  updated: "Recently updated",
};

export const TASK_SORTS = Object.keys(TASK_SORT_LABELS);
