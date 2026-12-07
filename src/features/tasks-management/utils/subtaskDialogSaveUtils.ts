import { toRepositoryDateTime } from "@/features/posts-management/utils/postScheduleUtils";
import type { CreateSubtaskInput } from "@/features/tasks-management/types/taskInputs";
import { parseAssigneeKeys } from "@/features/tasks-management/utils/taskAssigneeListUtils";
import type { SubtaskFormValues } from "@/features/tasks-management/utils/subtaskFormUtils";
import type { Result } from "@/shared/types/result";

/** Full (non-status-only) create payload, or a validation error. */
export function buildSubtaskSavePayload(
  values: SubtaskFormValues,
  parentTaskId: string,
): Result<CreateSubtaskInput> {
  const eta = toRepositoryDateTime(values.eta);
  if (!eta) {
    return { ok: false, error: "ETA requires both date and time." };
  }

  const { teamMemberIds, clientIds } = parseAssigneeKeys(values.assigneeKeys);
  if (teamMemberIds.length === 0 && clientIds.length === 0) {
    return { ok: false, error: "Assign to at least one teammate or client." };
  }

  return {
    ok: true,
    value: {
      parentTaskId,
      title: values.title.trim(),
      description: values.description.trim(),
      assigneeTeamMemberIds: teamMemberIds,
      assigneeClientIds: clientIds,
      priority: values.priority,
      etaDate: eta.date,
      etaTime: eta.time,
    },
  };
}
