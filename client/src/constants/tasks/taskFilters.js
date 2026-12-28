import { PERIOD_PRESETS } from "@/constants/shared/periods";
import { TASK_PRIORITY_LABELS } from "@/constants/tasks/taskPriorities";

// URL params for the extra filters; people and priority are comma lists
export const TASK_FILTER_PARAMS = {
  assignee: "assignee",
  reviewer: "reviewer",
  raisedBy: "raised_by",
  priority: "priority",
  due: "due",
};

// In a people filter, stands for the signed-in person
export const ME_FILTER_VALUE = "me";

// In the reviewer filter, tasks that have no reviewer yet
export const NO_REVIEWER_VALUE = "none";

const TASK_DUE_FILTER_LABELS = {
  overdue: "Late",
  today: "Today",
  tomorrow: "Tomorrow",
  this_week: "This week",
  next_week: "Next week",
  no_date: "No date",
};

export const TASK_DUE_FILTERS = Object.keys(TASK_DUE_FILTER_LABELS);

export const TASK_PRIORITY_FILTER_OPTIONS = Object.entries(TASK_PRIORITY_LABELS).map(([value, label]) => ({
  value,
  label,
}));

// The Due date select's "no filter" choice (a Select item cannot have an empty value)
export const ANY_DUE_FILTER = "any";
export const TASK_DUE_SELECT_OPTIONS = [
  { value: ANY_DUE_FILTER, label: "Any" },
  ...TASK_DUE_FILTERS.map((due) => ({ value: due, label: TASK_DUE_FILTER_LABELS[due] })),
];

export const TASK_CLIENT_FILTER_PARAM = "client";
export const TASKS_ALL_CLIENTS = "all";

export const TASK_PROJECT_FILTER_PARAM = "project";
export const TASKS_ALL_PROJECTS = "all";

// URL param: whose tasks an admin or manager is viewing on My Tasks
export const VIEW_AS_PARAM = "as";

// The quick choices of the dates filter
export const TASK_DATE_PRESETS = PERIOD_PRESETS.map((preset) =>
  preset.value.mode === "all" ? { ...preset, label: "All dates" } : preset,
);
