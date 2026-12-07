import type { Subtask, Task } from "@/features/tasks-management/types/types";
import type { TeamMemberRole } from "@/features/team-management/constants/teamMemberRoles";
import { hasTaskOversightEdit, canAccessTask, canClientAccessTask } from "@/features/tasks-management/utils/taskAccessUtils";

/** Anyone who can open the task detail can add a subtask. */
export function canCreateSubtaskAccess(input: {
  task: Task;
  teamRole: TeamMemberRole | null;
  teamMemberId: string | null;
  clientId: string | null;
}): boolean {
  if (canAccessTask(input)) return true;
  return canClientAccessTask(input.task, input.clientId);
}

function isSubtaskRaiser(
  subtask: Subtask,
  teamMemberId: string | null,
  clientId: string | null,
): boolean {
  if (teamMemberId && subtask.created_by_team_member_id === teamMemberId) {
    return true;
  }
  if (clientId && subtask.created_by_client_id === clientId) {
    return true;
  }
  return false;
}

function isSubtaskAssignee(
  subtask: Subtask,
  teamMemberId: string | null,
  clientId: string | null,
): boolean {
  if (
    teamMemberId &&
    (subtask.assigned_to_team_member_id === teamMemberId ||
      subtask.assignees.some(
        (assignee) => assignee.team_member_id === teamMemberId,
      ))
  ) {
    return true;
  }
  if (
    clientId &&
    (subtask.assigned_to_client_id === clientId ||
      subtask.assignees.some((assignee) => assignee.client_id === clientId))
  ) {
    return true;
  }
  return false;
}

/** Full edit/delete: admin, team-role manager, parent-task PM, or subtask raiser. */
export function canFullyEditSubtaskAccess(input: {
  subtask: Subtask;
  parentTask: Task;
  teamRole: TeamMemberRole | null;
  teamMemberId: string | null;
  clientId: string | null;
}): boolean {
  if (
    hasTaskOversightEdit({
      task: input.parentTask,
      teamRole: input.teamRole,
      teamMemberId: input.teamMemberId,
    })
  ) {
    return true;
  }
  return isSubtaskRaiser(input.subtask, input.teamMemberId, input.clientId);
}

/** Pencil: full edit (admin/role-manager/PM/raiser) or assignee (status only). */
export function canEditSubtaskAccess(input: {
  subtask: Subtask;
  parentTask: Task;
  teamRole: TeamMemberRole | null;
  teamMemberId: string | null;
  clientId: string | null;
}): boolean {
  return (
    canFullyEditSubtaskAccess(input) ||
    isSubtaskAssignee(input.subtask, input.teamMemberId, input.clientId)
  );
}
