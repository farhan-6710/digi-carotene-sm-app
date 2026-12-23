import { TASK_STATUS_ACTIONS } from "@/constants/tasks/taskStatusActions";

function isAllowed(transition, task, viewer) {
  if (!viewer.teamMemberId) return false;
  if (viewer.isManager) return true;
  if (transition.who === "reviewer") return task.reviewer_id === viewer.teamMemberId;
  if (transition.who === "raiser") return task.created_by_team_member_id === viewer.teamMemberId;
  // A task with a reviewer is completed by approval, not by its assignee.
  if (transition.id === "complete" && task.reviewer_id) return false;
  return task.assignees.some((assignee) => assignee.team_member_id === viewer.teamMemberId);
}

// What this person may do with the task now
export function availableTaskActions(task, viewer) {
  return TASK_STATUS_ACTIONS.filter(
    (transition) => transition.from.includes(task.status) && isAllowed(transition, task, viewer),
  );
}
