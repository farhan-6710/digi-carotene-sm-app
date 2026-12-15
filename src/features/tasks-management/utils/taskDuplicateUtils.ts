import type { CreateSubtaskInput, CreateTaskInput } from "@/features/tasks-management/types/taskInputs";
import type { Subtask, Task } from "@/features/tasks-management/types/types";

/** Everything except comments and history. */
export function toDuplicateTaskInput(task: Task): CreateTaskInput {
  return {
    smProjectId: task.sm_project_id,
    devProjectId: task.dev_project_id,
    otherProjectId: task.other_project_id,
    title: `Copy of ${task.title}`,
    description: task.description,
    assigneeTeamMemberIds: task.assignees.flatMap((assignee) => assignee.team_member_id ?? []),
    followerIds: task.followers.map((follower) => follower.id),
    priority: task.priority,
    etaDate: task.eta_date,
    etaTime: task.eta_time,
    clientVisible: task.client_visible,
    type: task.type,
  };
}

/** A subtask copied under the new task. A subtask with no teammate on it goes to whoever is duplicating. */
export function toDuplicateSubtaskInput(subtask: Subtask, newParentId: string, fallbackAssigneeId: string): CreateSubtaskInput {
  const teamIds = subtask.assignees.flatMap((assignee) => assignee.team_member_id ?? []);
  return {
    parentTaskId: newParentId,
    title: subtask.title,
    description: subtask.description,
    assigneeTeamMemberIds: teamIds.length > 0 ? teamIds : [fallbackAssigneeId],
    priority: subtask.priority,
    etaDate: subtask.eta_date,
    etaTime: subtask.eta_time,
  };
}
