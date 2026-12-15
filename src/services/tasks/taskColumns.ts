import type { CreateTaskInput, UpdateTaskInput } from "@/features/tasks-management/types/taskInputs";
import { toTaskDueColumns } from "@/features/tasks-management/utils/taskDueUtils";

export const TASK_ASSIGNEE_REQUIRED_MESSAGE = "Assign the task to at least one teammate.";

type TaskProjectIdsInput = Pick<CreateTaskInput, "smProjectId" | "devProjectId" | "otherProjectId">;

type TaskProjectColumns = {
  sm_project_id: string | null;
  dev_project_id: string | null;
  other_project_id: string | null;
};

/** Exactly one of SM / dev / other project. Throws when none or more than one is set. */
export function resolveTaskProjectIds(input: TaskProjectIdsInput): TaskProjectColumns {
  const smProjectId = input.smProjectId?.trim() || null;
  const devProjectId = input.devProjectId?.trim() || null;
  const otherProjectId = input.otherProjectId?.trim() || null;
  const setCount = [smProjectId, devProjectId, otherProjectId].filter(Boolean).length;

  if (setCount === 0) {
    throw new Error("Select a project.");
  }
  if (setCount > 1) {
    throw new Error("A task can belong to only one project.");
  }

  return {
    sm_project_id: smProjectId,
    dev_project_id: devProjectId,
    other_project_id: otherProjectId,
  };
}

/** Legacy single-assignee columns mirror the first assignee of each kind. */
export function syncAssigneeColumns(
  teamMemberIds: string[],
  clientIds: string[],
): { assigned_to_team_member_id: string | null; client_id: string | null } {
  return {
    assigned_to_team_member_id: teamMemberIds[0] ?? null,
    client_id: clientIds[0] ?? null,
  };
}

/** Columns for an update: only the fields present in the input. Throws on invalid project or assignees. */
export function toTaskUpdateColumns(input: UpdateTaskInput): Record<string, unknown> {
  const cols: Record<string, unknown> = {};
  if (
    input.smProjectId !== undefined ||
    input.devProjectId !== undefined ||
    input.otherProjectId !== undefined
  ) {
    Object.assign(
      cols,
      resolveTaskProjectIds({
        smProjectId: input.smProjectId ?? null,
        devProjectId: input.devProjectId ?? null,
        otherProjectId: input.otherProjectId ?? null,
      }),
    );
  }
  if (input.title !== undefined) cols.title = input.title.trim();
  if (input.description !== undefined) {
    cols.description = input.description?.trim() || null;
  }
  if (input.priority !== undefined) cols.priority = input.priority;
  if (input.etaDate && input.etaTime) Object.assign(cols, toTaskDueColumns(input.etaDate, input.etaTime));
  if (input.status !== undefined) cols.status = input.status;

  if (input.assigneeTeamMemberIds !== undefined || input.assigneeClientIds !== undefined) {
    const teamMemberIds = input.assigneeTeamMemberIds ?? [];
    const clientIds = input.assigneeClientIds ?? [];
    if (teamMemberIds.length === 0 && clientIds.length === 0) {
      throw new Error(TASK_ASSIGNEE_REQUIRED_MESSAGE);
    }
    Object.assign(cols, syncAssigneeColumns(teamMemberIds, clientIds));
  }
  if (input.clientVisible !== undefined) cols.client_visible = input.clientVisible;
  if (input.type !== undefined) cols.type = input.type;
  return cols;
}

/** Followers who are not already assignees. */
export function withoutAssignees(followerIds: string[], assigneeIds: string[]): string[] {
  const assigneeIdSet = new Set(assigneeIds);
  return followerIds.filter((id) => id && !assigneeIdSet.has(id));
}

/** One row per unique team member, then one per unique client, for a task or subtask assignee table. */
export function buildAssigneeRows(
  foreignKey: "task_id" | "subtask_id",
  parentId: string,
  teamMemberIds: string[],
  clientIds: string[],
): Array<Record<string, string | null>> {
  return [
    ...[...new Set(teamMemberIds)].filter(Boolean).map((id) => ({
      [foreignKey]: parentId,
      team_member_id: id,
      client_id: null,
    })),
    ...[...new Set(clientIds)].filter(Boolean).map((id) => ({
      [foreignKey]: parentId,
      team_member_id: null,
      client_id: id,
    })),
  ];
}
