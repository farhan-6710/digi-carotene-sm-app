import { matchesTableSearch } from "@/utils/shared/tableSearch";
import { formatAssigneeLabel } from "@/utils/tasks/taskAssigneeUtils";
import { filterTasksByClient, filterTasksByProject } from "@/utils/tasks/taskProjectFilters";
import { sortTasks } from "@/utils/tasks/taskSort";

// The tasks of a tab: all, raised by me, or raised for me
function filterTasksByTab(tasks, tab, teamMemberId) {
  if (!teamMemberId || tab === "all") return tasks;
  if (tab === "raised_by_me") return tasks.filter((task) => task.created_by_team_member_id === teamMemberId);

  return tasks.filter(
    (task) =>
      task.assignees.some((assignee) => assignee.team_member_id === teamMemberId) ||
      task.assigned_to_team_member_id === teamMemberId ||
      task.followers.some((member) => member.id === teamMemberId),
  );
}

function filterTasksByStatus(tasks, statusFilter) {
  if (statusFilter === "all") return tasks;
  if (statusFilter === "incomplete") {
    return tasks.filter((task) => task.status !== "done" && task.status !== "cancelled");
  }
  return tasks.filter((task) => task.status === statusFilter);
}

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
  const inTab = filterTasksByTab(tasks, filters.tab, filters.teamMemberId);
  const ofClient = filterTasksByClient(inTab, filters.clientFilter);
  const ofProject = filterTasksByProject(ofClient, filters.projectFilter);
  return applyTaskListView(ofProject, filters, (task) => [
    ...baseSearchFields(task),
    task.projects?.project_name,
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

// Client portal tasks page
export function filterClientTasks(tasks, view) {
  return applyTaskListView(tasks, view, (task) => [
    ...baseSearchFields(task),
    task.projects?.project_name,
    formatAssigneeLabel(task.assignees, { empty: "" }),
  ]);
}
