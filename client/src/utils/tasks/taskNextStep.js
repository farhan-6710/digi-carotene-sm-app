import { isAssigned, isReviewer } from "@/utils/dashboard/waitingTasks";
import { formatAssigneeLabel } from "@/utils/tasks/taskAssigneeUtils";
import { openBlockers } from "@/utils/tasks/taskDependencies";

// One sentence that says what has to happen next with a task, for the person looking
export function getNextStepText(task, { teamMemberId, reviewerName }) {
  const isMine = isAssigned(task, teamMemberId);
  const people = formatAssigneeLabel(task.assignees, { member: task.assigned_to, client: task.client }, { empty: "" });
  const blockers = openBlockers(task.blocked_by ?? []).map((blocker) => blocker.key);

  if (task.status === "done") return "Nothing. This task is done.";
  if (task.status === "cancelled") return "Nothing. This task was cancelled.";
  if (task.status === "blocked") return `Blocked: ${task.blocked_reason || "no reason given"}`;
  if (task.status === "waiting_on_client") return `Waiting on the client: ${task.waiting_note || "no note given"}`;
  if (task.status === "in_review") {
    if (isReviewer(task, teamMemberId)) return "Look at the work, then approve it or ask for changes.";
    return `${reviewerName ?? "The reviewer"} looks at the work now.`;
  }

  if (blockers.length > 0) return `Finish ${blockers.join(", ")} first. This task waits for it.`;
  if (!people) return "Choose who does it.";
  if (task.status === "todo") return isMine ? "Start when you are ready." : `Not started yet. It is with ${people}.`;
  return isMine ? "You are on it. Send it for review when it is ready." : `In progress with ${people}.`;
}
