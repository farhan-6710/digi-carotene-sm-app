import type { UpdateSubtaskInput } from "@/features/tasks-management/types/taskInputs";

export const SUBTASK_ASSIGNEE_REQUIRED_MESSAGE = "Assign the subtask to at least one teammate or client.";

/** Legacy single-assignee columns mirror the first assignee of each kind. */
export function syncSubtaskAssigneeColumns(
  teamMemberIds: string[],
  clientIds: string[],
): { assigned_to_team_member_id: string | null; assigned_to_client_id: string | null } {
  return {
    assigned_to_team_member_id: teamMemberIds[0] ?? null,
    assigned_to_client_id: clientIds[0] ?? null,
  };
}

/** Exactly one creator: a teammate or a client. Throws otherwise. */
export function resolveSubtaskCreator(creator: {
  teamMemberId?: string | null;
  clientId?: string | null;
}): { created_by_team_member_id: string | null; created_by_client_id: string | null } {
  const createdByTeamMemberId = creator.teamMemberId?.trim() || null;
  const createdByClientId = creator.clientId?.trim() || null;
  if (
    (createdByTeamMemberId && createdByClientId) ||
    (!createdByTeamMemberId && !createdByClientId)
  ) {
    throw new Error("Subtask creator must be a teammate or client.");
  }
  return { created_by_team_member_id: createdByTeamMemberId, created_by_client_id: createdByClientId };
}

/** Columns for an update: only the fields present in the input. Throws on an empty assignee list. */
export function toSubtaskUpdateColumns(input: UpdateSubtaskInput): Record<string, unknown> {
  const patch: Record<string, unknown> = {};

  if (input.title !== undefined) patch.title = input.title.trim();
  if (input.description !== undefined) {
    patch.description = input.description.trim();
  }
  if (input.priority !== undefined) patch.priority = input.priority;
  if (input.etaDate !== undefined) patch.eta_date = input.etaDate;
  if (input.etaTime !== undefined) patch.eta_time = input.etaTime;
  if (input.status !== undefined) patch.status = input.status;

  if (input.assigneeTeamMemberIds !== undefined || input.assigneeClientIds !== undefined) {
    const teamMemberIds = input.assigneeTeamMemberIds ?? [];
    const clientIds = input.assigneeClientIds ?? [];
    if (teamMemberIds.length === 0 && clientIds.length === 0) {
      throw new Error(SUBTASK_ASSIGNEE_REQUIRED_MESSAGE);
    }
    Object.assign(patch, syncSubtaskAssigneeColumns(teamMemberIds, clientIds));
  }
  return patch;
}
