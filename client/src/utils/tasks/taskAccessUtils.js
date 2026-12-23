import { isAdminOrManagerRole } from "@/utils/shared/rbac";

// The tasks of a tab: all, raised by me, or raised for me
export function filterTasksByTab(tasks, tab, teamMemberId) {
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

// Full oversight edit: admin, team-role manager, or this project's manager_id. Used for tasks and subtasks
function hasTaskOversightEdit(input) {
  const { task, teamRole, teamMemberId } = input;
  if (isAdminOrManagerRole(teamRole)) return true;
  return Boolean(teamMemberId && task.projects?.manager_id === teamMemberId);
}

// Full edit: admin, team-role manager, project manager, or raiser
export function canEditTaskAccess(input) {
  const { task, teamRole, teamMemberId } = input;
  if (hasTaskOversightEdit({ task, teamRole, teamMemberId })) return true;
  return Boolean(
    teamMemberId && task.created_by_team_member_id === teamMemberId,
  );
}

function isTaskTeamAssignee(task, teamMemberId) {
  if (task.assigned_to_team_member_id === teamMemberId) return true;
  return task.assignees.some(
    (assignee) => assignee.team_member_id === teamMemberId,
  );
}

// Checklist writes match the database: full edit, or an assignee
export function canEditTaskChecklist(input) {
  if (canEditTaskAccess(input)) return true;
  return Boolean(input.teamMemberId && isTaskTeamAssignee(input.task, input.teamMemberId));
}
