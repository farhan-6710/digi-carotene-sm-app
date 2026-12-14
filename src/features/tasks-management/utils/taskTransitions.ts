import { TASK_TRANSITIONS } from "@/features/tasks-management/constants/taskTransitions";
import type { ActionTask, ActionViewer, TaskTransition } from "@/features/tasks-management/types/transitions";

function isAllowed(transition: TaskTransition, task: ActionTask, viewer: ActionViewer): boolean {
  if (!viewer.teamMemberId) return false;
  if (viewer.isManager) return true;
  if (transition.who === "reviewer") return task.reviewer_id === viewer.teamMemberId;
  if (transition.who === "raiser") return task.created_by_team_member_id === viewer.teamMemberId;
  // A task with a reviewer is completed by approval, not by its assignee.
  if (transition.id === "complete" && task.reviewer_id) return false;
  return task.assignees.some((assignee) => assignee.team_member_id === viewer.teamMemberId);
}

export function availableTaskActions(task: ActionTask, viewer: ActionViewer): TaskTransition[] {
  return TASK_TRANSITIONS.filter(
    (transition) => transition.from.includes(task.status) && isAllowed(transition, task, viewer),
  );
}
