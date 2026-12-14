import type { CreateTaskInput } from "@/features/tasks-management/types/taskInputs";
import type { Task } from "@/features/tasks-management/types/types";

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
  };
}
