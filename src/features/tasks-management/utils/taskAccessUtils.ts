import type { TaskTabId } from "@/features/tasks-management/constants/taskTabs";
import type { Task } from "@/features/tasks-management/types/types";
import type { TeamMemberRole } from "@/features/team-management/constants/teamMemberRoles";
import { isAdminOrManagerRole } from "@/shared/utils/rbac";

export function filterTasksByTab(
  tasks: Task[],
  tab: TaskTabId,
  teamMemberId: string | null,
): Task[] {
  if (!teamMemberId || tab === "all") return tasks;

  if (tab === "raised_by_me") {
    return tasks.filter(
      (task) => task.created_by_team_member_id === teamMemberId,
    );
  }

  return tasks.filter(
    (task) =>
      task.assignees.some(
        (assignee) => assignee.team_member_id === teamMemberId,
      ) ||
      task.assigned_to_team_member_id === teamMemberId ||
      task.followers.some((member) => member.id === teamMemberId),
  );
}

/**
 * Full oversight edit: admin, team-role manager, or this project's manager_id.
 * Used for tasks and subtasks.
 */
export function hasTaskOversightEdit(input: {
  task: Task;
  teamRole: TeamMemberRole | null;
  teamMemberId: string | null;
}): boolean {
  const { task, teamRole, teamMemberId } = input;
  if (isAdminOrManagerRole(teamRole)) return true;
  return Boolean(teamMemberId && task.projects?.manager_id === teamMemberId);
}

/** Full edit: admin, team-role manager, project manager, or raiser. */
export function canEditTaskAccess(input: {
  task: Task;
  teamRole: TeamMemberRole | null;
  teamMemberId: string | null;
}): boolean {
  const { task, teamRole, teamMemberId } = input;
  if (hasTaskOversightEdit({ task, teamRole, teamMemberId })) return true;
  return Boolean(
    teamMemberId && task.created_by_team_member_id === teamMemberId,
  );
}

function isTaskTeamAssignee(task: Task, teamMemberId: string): boolean {
  if (task.assigned_to_team_member_id === teamMemberId) return true;
  return task.assignees.some(
    (assignee) => assignee.team_member_id === teamMemberId,
  );
}

/** Checklist writes match the database: full edit, or an assignee. */
export function canEditTaskChecklist(input: {
  task: Task;
  teamRole: TeamMemberRole | null;
  teamMemberId: string | null;
}): boolean {
  if (canEditTaskAccess(input)) return true;
  return Boolean(input.teamMemberId && isTaskTeamAssignee(input.task, input.teamMemberId));
}

/** View + chat + raise subtasks: oversight roles, raiser, assignee, deps, PM. */
export function canAccessTask(input: {
  task: Task;
  teamRole: TeamMemberRole | null;
  teamMemberId: string | null;
}): boolean {
  const { task, teamRole, teamMemberId } = input;
  if (!teamMemberId) return false;
  if (isAdminOrManagerRole(teamRole)) return true;
  if (task.projects?.manager_id === teamMemberId) return true;
  if (task.created_by_team_member_id === teamMemberId) return true;
  if (task.reviewer_id === teamMemberId) return true;
  if (isTaskTeamAssignee(task, teamMemberId)) return true;
  return task.followers.some((member) => member.id === teamMemberId);
}

/** Client portal: any task on this client's SM or Dev projects. */
export function canClientAccessTask(
  task: Task,
  clientId: string | null,
): boolean {
  if (!clientId) return false;
  if (task.projects?.clients?.id === clientId) return true;
  // Fallbacks when project embed is incomplete.
  if (task.client_id === clientId) return true;
  if (task.dependency_client_id === clientId) return true;
  return task.assignees.some((assignee) => assignee.client_id === clientId);
}
