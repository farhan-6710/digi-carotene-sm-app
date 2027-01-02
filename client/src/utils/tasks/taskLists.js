import { matchesTableSearch } from "@/utils/shared/tableSearch";
import { formatAssigneeLabel } from "@/utils/tasks/taskAssignees";
import { filterTasksByClient, filterTasksByProject } from "@/utils/tasks/taskProjectFilters";

const PRIORITY_RANK = { low: 0, medium: 1, high: 2 };

const byDue = (a, b) => a.eta_date.localeCompare(b.eta_date) || a.eta_time.localeCompare(b.eta_time);
const byPriority = (a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];

// How two tasks compare in each order of TASK_SORTS
const COMPARE = {
  eta_asc: byDue,
  eta_desc: (a, b) => byDue(b, a),
  priority_asc: (a, b) => byPriority(a, b) || byDue(a, b),
  priority_desc: (a, b) => byPriority(b, a) || byDue(a, b),
  title_asc: (a, b) => a.title.localeCompare(b.title) || byDue(a, b),
  newest: (a, b) => b.created_at.localeCompare(a.created_at),
  oldest: (a, b) => a.created_at.localeCompare(b.created_at),
  updated: (a, b) => b.updated_at.localeCompare(a.updated_at),
};

const sortTasks = (tasks, sort) => tasks.toSorted(COMPARE[sort] ?? byDue);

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

// Project detail page: the tasks of one project
export function filterProjectTasks(tasks, view) {
  return applyTaskListView(tasks, view, (task) => [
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
