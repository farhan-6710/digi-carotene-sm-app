export const TASK_GROUPS = ["status", "assignee", "project", "priority", "due", "none"];
export const TASK_GROUP_PARAM = "group";
export const DEFAULT_TASK_GROUP = "status";

export const TASK_GROUP_LABELS = {
  status: "Status",
  assignee: "Assignee",
  project: "Project",
  priority: "Priority",
  due: "Due",
  none: "None",
};

export const TASK_DUE_BUCKET_LABELS = {
  overdue: "Overdue",
  today: "Today",
  tomorrow: "Tomorrow",
  this_week: "Later this week",
  next_week: "Next week",
  later: "Later",
  earlier: "Earlier (closed)",
  no_date: "No date",
};

export const TASK_DUE_BUCKETS = Object.keys(TASK_DUE_BUCKET_LABELS);

export const UNASSIGNED_LABEL = "Unassigned";
export const NO_PROJECT_LABEL = "No project";
