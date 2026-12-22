import { filterTasksByTab } from "@/features/tasks-management/utils/taskAccessUtils";
import { formatAssigneeLabel } from "@/features/tasks-management/utils/taskAssigneeListUtils";
import { filterTasksByClient } from "@/features/tasks-management/utils/taskClientFilterUtils";
import { filterTasksByProject } from "@/features/tasks-management/utils/taskProjectFilterUtils";
import { sortTasks } from "@/features/tasks-management/utils/taskSortUtils";
import { filterTasksByStatus } from "@/features/tasks-management/utils/taskStatusFilterUtils";
import { matchesListingSearch } from "@/shared/utils/listingSearch";

/** Status → search → sort: the last steps of every task list. */
function applyTaskListView(tasks, view, searchFields) {
  const matching = filterTasksByStatus(tasks, view.statusFilter).filter((task) =>
    matchesListingSearch(view.searchQuery, searchFields(task)),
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

/** Team tasks page: tab → client → project, then status, search and sort. */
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

/** Project detail page: tasks on one project. */
export function filterProjectTasks(tasks, filters) {
  const forProject = tasks.filter((task) => taskMatchesProject(task, filters.projectKind, filters.projectId));
  return applyTaskListView(forProject, filters, (task) => [
    ...baseSearchFields(task),
    task.created_by?.member_name,
    task.assigned_to?.member_name,
  ]);
}

/** Client portal tasks page. */
export function filterClientTasks(tasks, view) {
  return applyTaskListView(tasks, view, (task) => [
    ...baseSearchFields(task),
    task.projects?.project_name,
    formatAssigneeLabel(task.assignees, { member: task.assigned_to, client: task.client }, { empty: "" }),
  ]);
}
