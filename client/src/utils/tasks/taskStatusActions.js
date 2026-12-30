// The task lifecycle. The `task_transition` database function enforces the same rules
const TASK_STATUS_ACTIONS = [
  { id: "start", to: "in_progress", label: "Start", from: ["todo"], who: "assignee" },
  { id: "send_for_review", to: "in_review", label: "Send for review", from: ["in_progress"], who: "assignee", input: "reviewer" },
  { id: "approve", to: "done", label: "Approve", from: ["in_review"], who: "reviewer" },
  { id: "request_changes", to: "in_progress", label: "Request changes", from: ["in_review"], who: "reviewer", input: "note" },
  { id: "complete", to: "done", label: "Complete", from: ["todo", "in_progress"], who: "assignee" },
  { id: "resume", to: "in_progress", label: "Resume", from: ["blocked", "waiting_on_client"], who: "assignee" },
  { id: "wait_on_client", to: "waiting_on_client", label: "Waiting on client", from: ["todo", "in_progress"], who: "assignee", input: "note" },
  { id: "block", to: "blocked", label: "Block", from: ["todo", "in_progress", "in_review"], who: "assignee", input: "note" },
  { id: "reopen", to: "in_progress", label: "Reopen", from: ["done"], who: "raiser", input: "note" },
  {
    id: "cancel", to: "cancelled",
    label: "Cancel task",
    from: ["todo", "in_progress", "in_review", "waiting_on_client", "blocked"],
    who: "raiser",
    input: "note",
  },
];

function isAllowed(action, task, viewer) {
  if (!viewer.teamMemberId) return false;
  if (viewer.isManager) return true;
  if (action.who === "reviewer") return task.reviewer_id === viewer.teamMemberId;
  if (action.who === "raiser") return task.created_by_team_member_id === viewer.teamMemberId;
  // A task with a reviewer is completed by approval, not by its assignee.
  if (action.id === "complete" && task.reviewer_id) return false;
  return task.assignees.some((assignee) => assignee.team_member_id === viewer.teamMemberId);
}

// What this person may do with the task now
export function availableTaskActions(task, viewer) {
  return TASK_STATUS_ACTIONS.filter(
    (action) => action.from.includes(task.status) && isAllowed(action, task, viewer),
  );
}
