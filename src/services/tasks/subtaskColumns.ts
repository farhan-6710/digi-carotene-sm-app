import type { UpdateSubtaskInput } from "@/features/tasks-management/types/taskInputs";
import { toTaskDueColumns } from "@/features/tasks-management/utils/taskDueUtils";

export const SUBTASK_ASSIGNEE_REQUIRED_MESSAGE = "Assign the subtask to at least one teammate.";

/** The legacy single-assignee column mirrors the first assignee. */
export function syncSubtaskAssigneeColumns(teamMemberIds: string[]): { assigned_to_team_member_id: string | null } {
  return { assigned_to_team_member_id: teamMemberIds[0] ?? null };
}

/** Only teammates create subtasks. Throws otherwise. */
export function resolveSubtaskCreator(creator: { teamMemberId?: string | null }): { created_by_team_member_id: string } {
  const createdByTeamMemberId = creator.teamMemberId?.trim();
  if (!createdByTeamMemberId) throw new Error("Only a teammate can create a subtask.");
  return { created_by_team_member_id: createdByTeamMemberId };
}

/** Columns for an update: only the fields present in the input. Throws on an empty assignee list. */
export function toSubtaskUpdateColumns(input: UpdateSubtaskInput): Record<string, unknown> {
  const patch: Record<string, unknown> = {};

  if (input.title !== undefined) patch.title = input.title.trim();
  if (input.description !== undefined) {
    patch.description = input.description.trim() || null;
  }
  if (input.priority !== undefined) patch.priority = input.priority;
  if (input.etaDate && input.etaTime) Object.assign(patch, toTaskDueColumns(input.etaDate, input.etaTime));
  if (input.status !== undefined) patch.status = input.status;

  if (input.assigneeTeamMemberIds !== undefined) {
    if (input.assigneeTeamMemberIds.length === 0) throw new Error(SUBTASK_ASSIGNEE_REQUIRED_MESSAGE);
    Object.assign(patch, syncSubtaskAssigneeColumns(input.assigneeTeamMemberIds));
  }
  return patch;
}
