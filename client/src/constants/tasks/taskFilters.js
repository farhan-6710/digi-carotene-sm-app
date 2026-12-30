import { PERIOD_PRESETS } from "@/constants/shared/periods";
import { TASK_STATUS_LABELS } from "@/constants/tasks/taskStatuses";

// The status filter. Its default shows unfinished work: every status except done and cancelled
export const TASK_STATUS_FILTER_PARAM = "status";
export const DEFAULT_TASK_STATUS_FILTER = "incomplete";
export const TASK_STATUS_FILTER_LABELS = { incomplete: "Open", ...TASK_STATUS_LABELS, all: "All" };
export const TASK_STATUS_FILTERS = Object.keys(TASK_STATUS_FILTER_LABELS);

// Whose tasks: all, or only those the person created, does or follows. Saved views and old links set it
export const TASK_TAB_PARAM = "tab";
export const DEFAULT_TASK_TAB = "all";
export const TASK_TAB_LABELS = {
  all: "All",
  raised_by_me: "Created by me",
  raised_for_me: "Assigned or followed",
};
export const TASK_TABS = Object.keys(TASK_TAB_LABELS);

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
