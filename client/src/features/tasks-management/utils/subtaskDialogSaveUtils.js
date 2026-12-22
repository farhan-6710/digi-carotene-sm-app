import { toRepositoryDateTime } from "@/features/posts-management/utils/postScheduleUtils";
import { parseAssigneeKeys } from "@/features/tasks-management/utils/taskAssigneeListUtils";

/** Full (non-status-only) create payload, or a validation error. */
export function buildSubtaskSavePayload(values, parentTaskId) {
  const eta = toRepositoryDateTime(values.eta);
  if (!eta) {
    return { ok: false, error: "ETA requires both date and time." };
  }

  const { teamMemberIds, clientIds } = parseAssigneeKeys(values.assigneeKeys);
  if (teamMemberIds.length === 0 && clientIds.length === 0) {
    return { ok: false, error: "Assign to at least one teammate." };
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
