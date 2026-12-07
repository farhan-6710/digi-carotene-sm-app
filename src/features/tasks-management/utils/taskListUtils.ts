import type { ProjectKind } from "@/features/sm-projects/types/types";
import type { TaskTabId } from "@/features/tasks-management/constants/taskTabs";
import type { Task, TaskListView } from "@/features/tasks-management/types/types";
import { filterTasksByTab } from "@/features/tasks-management/utils/taskAccessUtils";
import { formatAssigneeLabel } from "@/features/tasks-management/utils/taskAssigneeListUtils";
import { filterTasksByClient } from "@/features/tasks-management/utils/taskClientFilterUtils";
import { filterTasksByProject } from "@/features/tasks-management/utils/taskProjectFilterUtils";
import { sortTasks } from "@/features/tasks-management/utils/taskSortUtils";
import { filterTasksByStatus } from "@/features/tasks-management/utils/taskStatusFilterUtils";
import { matchesListingSearch } from "@/shared/utils/listingSearch";

type SearchFields = (task: Task) => Array<string | null | undefined>;

/** Status → search → sort: the last steps of every task list. */
function applyTaskListView(tasks: Task[], view: TaskListView, searchFields: SearchFields): Task[] {
  const matching = filterTasksByStatus(tasks, view.statusFilter).filter((task) =>
    matchesListingSearch(view.searchQuery, searchFields(task)),
  );
  return sortTasks(matching, view.sort);
}

const baseSearchFields = (task: Task) => [
  task.title,
  task.description,
  task.priority,
  task.status,
  task.eta_date,
  task.eta_time,
];

export function taskMatchesProject(
  task: Pick<Task, "sm_project_id" | "dev_project_id" | "other_project_id">,
  projectKind: ProjectKind,
  projectId: string,
): boolean {
  if (projectKind === "sm") return task.sm_project_id === projectId;
  if (projectKind === "dev") return task.dev_project_id === projectId;
  return task.other_project_id === projectId;
}

/** Team tasks page: tab → client → project, then status, search and sort. */
export function filterTasksList(
  tasks: Task[],
  filters: TaskListView & {
    tab: TaskTabId;
    teamMemberId: string | null;
    clientFilter: string;
    projectFilter: string;
  },
): Task[] {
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
export function filterProjectTasks(
  tasks: Task[],
  filters: TaskListView & { projectKind: ProjectKind; projectId: string },
): Task[] {
  const forProject = tasks.filter((task) => taskMatchesProject(task, filters.projectKind, filters.projectId));
  return applyTaskListView(forProject, filters, (task) => [
    ...baseSearchFields(task),
    task.created_by?.member_name,
    task.assigned_to?.member_name,
  ]);
}

/** Client portal tasks page. */
export function filterClientTasks(tasks: Task[], view: TaskListView): Task[] {
  return applyTaskListView(tasks, view, (task) => [
    ...baseSearchFields(task),
    task.projects?.project_name,
    formatAssigneeLabel(task.assignees, { member: task.assigned_to, client: task.client }, { empty: "" }),
  ]);
}
