/** My Tasks holds what the person is assigned, plus what waits on their review. */
export function isPersonsTask(task, memberId) {
  if (task.assignees.some((assignee) => assignee.team_member_id === memberId)) return true;
  return task.status === "in_review" && task.reviewer_id === memberId;
}
