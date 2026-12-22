import { hasTaskOversightEdit, canAccessTask, canClientAccessTask } from "@/features/tasks-management/utils/taskAccessUtils";

/** Anyone who can open the task detail can add a subtask. */
export function canCreateSubtaskAccess(input) {
  if (canAccessTask(input)) return true;
  return canClientAccessTask(input.task, input.clientId);
}

function isSubtaskRaiser(subtask, teamMemberId, clientId) {
  if (teamMemberId && subtask.created_by_team_member_id === teamMemberId) {
    return true;
  }
  if (clientId && subtask.created_by_client_id === clientId) {
    return true;
  }
  return false;
}

/** Full edit/delete: admin, team-role manager, parent-task PM, or subtask raiser. */
export function canFullyEditSubtaskAccess(input) {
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
