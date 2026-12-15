import type { TaskDueFilterId } from "@/features/tasks-management/types/taskFilters";
import { TASK_PRIORITY_LABELS } from "@/features/tasks-management/constants/taskPriorities";

/** URL params for the extra filters; people and priority are comma lists. */
export const TASK_FILTER_PARAMS = {
  assignee: "assignee",
  reviewer: "reviewer",
  raisedBy: "raised_by",
  priority: "priority",
  due: "due",
} as const;

/** In a people filter, stands for the signed-in person. */
export const ME_FILTER_VALUE = "me";

/** In the reviewer filter, tasks that have no reviewer yet. */
export const NO_REVIEWER_VALUE = "none";

export const NO_DUE_FILTER = "" as const;

export const TASK_DUE_FILTER_LABELS: Record<TaskDueFilterId, string> = {
  overdue: "Overdue",
  today: "Due today",
  tomorrow: "Due tomorrow",
  this_week: "Due this week",
  next_week: "Due next week",
  no_date: "No date",
};

export const TASK_DUE_FILTERS = Object.keys(TASK_DUE_FILTER_LABELS) as TaskDueFilterId[];

export const TASK_PRIORITY_FILTER_OPTIONS = Object.entries(TASK_PRIORITY_LABELS).map(([value, label]) => ({
  value,
  label,
}));

/** The Due select's "no filter" choice (a Select item cannot have an empty value). */
export const ANY_DUE_FILTER = "any";
export const TASK_DUE_SELECT_OPTIONS = [ANY_DUE_FILTER, ...TASK_DUE_FILTERS] as const;
