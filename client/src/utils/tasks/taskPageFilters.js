import { TASKS_ALL_CLIENTS, TASKS_ALL_PROJECTS } from "@/constants/tasks/taskFilters";
import { DEFAULT_TASK_STATUS_FILTER } from "@/constants/tasks/taskStatusFilter";
import { DEFAULT_TASK_TAB } from "@/constants/tasks/taskTabs";
import { isTaskOverdue } from "@/utils/tasks/rescheduleUtils";
import { filterTasksByFilters, filterTasksByPeriod } from "@/utils/tasks/taskFilters";
import { filterTasksList } from "@/utils/tasks/taskListUtils";

// The tasks that match everything set on the page. list: what useTaskListFilters returns
export function matchTasks(tasks, list, teamMemberId, now) {
  // The columns of the board are the statuses, so it shows them all
  const statusFilter = list.view === "board" ? "all" : list.statusFilter;
  const inDates = filterTasksByPeriod(tasks, list.range);
  const matching = filterTasksList(inDates, { ...list, statusFilter, teamMemberId });
  return filterTasksByFilters(matching, list.advancedFilters, teamMemberId, now);
}

// The late tasks that only the chosen dates hide. The page says how many there are
export function getLateTasksOutsideDates(tasks, list, teamMemberId, now) {
  if (!list.range) return [];
  const inDates = new Set(filterTasksByPeriod(tasks, list.range));
  const late = tasks.filter((task) => !inDates.has(task) && isTaskOverdue(task, now));
  return matchTasks(late, { ...list, range: null }, teamMemberId, now);
}

// How many filters are set, without the search
export function countTaskFilters(list) {
  const { advancedFilters: filters } = list;
  return [
    list.view !== "board" && list.statusFilter !== DEFAULT_TASK_STATUS_FILTER,
    list.tab !== DEFAULT_TASK_TAB,
    list.projectFilter !== TASKS_ALL_PROJECTS,
    list.clientFilter !== TASKS_ALL_CLIENTS,
    filters.assignees.length > 0,
    filters.reviewers.length > 0,
    filters.raisedBy.length > 0,
    filters.priorities.length > 0,
    Boolean(filters.due),
    Boolean(list.range),
  ].filter(Boolean).length;
}
