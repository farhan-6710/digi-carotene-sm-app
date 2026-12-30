// The tasks as a list or as a board. The default stays out of the address
export const TASK_VIEWS = ["list", "board"];
export const TASK_VIEW_PARAM = "view";
export const DEFAULT_TASK_VIEW = "list";

// What a dragged row or card carries: the id of its task, as text
export const TASK_DRAG_TYPE = "text/plain";

// How the list is grouped
export const TASK_GROUP_PARAM = "group";
export const DEFAULT_TASK_GROUP = "due";
export const TASK_GROUP_LABELS = {
  due: "Due date",
  status: "Status",
  assignee: "Assignee",
  project: "Project",
  priority: "Priority",
  none: "None",
};
export const TASK_GROUPS = Object.keys(TASK_GROUP_LABELS);

// The groups by due date, in their order
export const TASK_DUE_GROUP_LABELS = {
  overdue: "Late",
  today: "Today",
  tomorrow: "Tomorrow",
  this_week: "Later this week",
  next_week: "Next week",
  later: "Later",
  earlier: "Earlier, closed",
  no_date: "No date",
};
