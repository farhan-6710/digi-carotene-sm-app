import { DEFAULT_TASK_SORT } from "@/constants/tasks/taskSort";
import { DEFAULT_TASK_STATUS_FILTER } from "@/constants/tasks/taskStatusFilter";
import { filterTasksByTab } from "@/utils/tasks/taskAccessUtils";
import { formatAssigneeLabel } from "@/utils/tasks/taskAssigneeUtils";
import { filterTasksByClient } from "@/utils/tasks/taskClientFilterUtils";
import { filterTasksByProject } from "@/utils/tasks/taskProjectFilterUtils";
import { sortTasks } from "@/utils/tasks/taskSortUtils";
import { matchesTableSearch } from "@/utils/shared/tableSearch";

// Status → search → sort: the last steps of every task list
function applyTaskListView(tasks, view, searchFields) {
  const matching = filterTasksByStatus(tasks, view.statusFilter).filter((task) =>
    matchesTableSearch(view.searchQuery, searchFields(task)),
  );
  return sortTasks(matching, view.sort);
}

const baseSearchFields = (task) => [
  task.title,
  task.description,
  task.priority,
  task.status,
  task.eta_date,
  task.eta_time,
];

export function taskMatchesProject(task, projectKind, projectId) {
  if (projectKind === "sm") return task.sm_project_id === projectId;
  if (projectKind === "dev") return task.dev_project_id === projectId;
  return task.other_project_id === projectId;
}

// Team tasks page: tab → client → project, then status, search and sort
export function filterTasksList(tasks, filters) {
  const scoped = filterTasksByProject(
    filterTasksByClient(filterTasksByTab(tasks, filters.tab, filters.teamMemberId), filters.clientFilter),
    filters.projectFilter,
  );
  return applyTaskListView(scoped, filters, (task) => [
    ...baseSearchFields(task),
    task.projects?.project_name,
    task.client?.client_name,
    task.projects?.clients?.client_name,
    task.created_by?.member_name,
    task.assigned_to?.member_name,
  ]);
}

// Project detail page: tasks on one project
export function filterProjectTasks(tasks, filters) {
  const forProject = tasks.filter((task) => taskMatchesProject(task, filters.projectKind, filters.projectId));
  return applyTaskListView(forProject, filters, (task) => [
    ...baseSearchFields(task),
    task.created_by?.member_name,
    task.assigned_to?.member_name,
  ]);
}

// The Work panel: open tasks of one tab, in the default order
export function filterWorkPanelTasks(tasks, { tab, teamMemberId, searchQuery }) {
  const view = { statusFilter: DEFAULT_TASK_STATUS_FILTER, sort: DEFAULT_TASK_SORT, searchQuery };
  return applyTaskListView(filterTasksByTab(tasks, tab, teamMemberId), view, (task) => [
    task.title,
    task.description,
    task.projects?.project_name,
    task.client?.client_name,
    task.projects?.clients?.client_name,
    task.assigned_to?.member_name,
    task.status,
    task.priority,
  ]);
}

// Client portal tasks page
export function filterClientTasks(tasks, view) {
  return applyTaskListView(tasks, view, (task) => [
    ...baseSearchFields(task),
    task.projects?.project_name,
    formatAssigneeLabel(task.assignees, { member: task.assigned_to, client: task.client }, { empty: "" }),
  ]);
}

export function filterTasksByStatus(tasks, statusFilter) {
  if (statusFilter === "all") return tasks;
  if (statusFilter === "incomplete") {
    return tasks.filter((task) => task.status !== "done" && task.status !== "cancelled");
  }
  return tasks.filter((task) => task.status === statusFilter);
}
