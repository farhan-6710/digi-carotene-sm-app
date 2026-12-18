import { TASKS_ALL_CLIENTS } from "@/features/tasks-management/constants/taskClientFilter";
import { TASKS_ALL_PROJECTS } from "@/features/tasks-management/constants/taskProjectFilter";
import { DEFAULT_TASK_STATUS_FILTER } from "@/features/tasks-management/constants/taskStatusFilter";
import { DEFAULT_TASK_TAB } from "@/features/tasks-management/constants/taskTabs";
import type { TaskFilterCounts, TasksFilterBarProps } from "@/features/tasks-management/types/tasksFilterBar";

type CountInput = Pick<
  TasksFilterBarProps,
  "searchQuery" | "statusFilter" | "hideStatusFilter" | "clientFilter" | "projectFilter" | "tab" | "advancedFilters"
>;

const flag = (isSet: boolean) => (isSet ? 1 : 0);

/** How many filters are set, split the way the filter row shows them. */
export function countTaskFilters(input: CountInput): TaskFilterCounts {
  const { advancedFilters: filters } = input;
  const primary =
    flag(!input.hideStatusFilter && input.statusFilter !== DEFAULT_TASK_STATUS_FILTER) +
    flag(filters.assignees.length > 0) +
    flag(input.projectFilter !== TASKS_ALL_PROJECTS) +
    flag(Boolean(filters.due));
  const more =
    flag(input.clientFilter !== TASKS_ALL_CLIENTS) +
    flag(filters.reviewers.length > 0) +
    flag(filters.raisedBy.length > 0) +
    flag(filters.priorities.length > 0);
  const total = primary + more + flag(input.tab !== DEFAULT_TASK_TAB) + flag(Boolean(input.searchQuery.trim()));
  return { primary, more, total };
}
