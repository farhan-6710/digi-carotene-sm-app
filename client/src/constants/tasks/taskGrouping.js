export const TASK_GROUPS = ["due", "status", "assignee", "project", "priority", "none"];
export const TASK_GROUP_PARAM = "group";
export const DEFAULT_TASK_GROUP = "due";

export const TASK_GROUP_LABELS = {
  status: "Status",
  assignee: "Assignee",
  project: "Project",
  priority: "Priority",
  due: "Due date",
  none: "None",
};

export const TASK_DUE_BUCKET_LABELS = {
  overdue: "Late",
  today: "Today",
  tomorrow: "Tomorrow",
  this_week: "Later this week",
  next_week: "Next week",
  later: "Later",
  earlier: "Earlier, closed",
  no_date: "No date",
};

export const TASK_DUE_BUCKETS = Object.keys(TASK_DUE_BUCKET_LABELS);

export const UNASSIGNED_LABEL = "Unassigned";
export const NO_PROJECT_LABEL = "No project";
