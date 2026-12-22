import { toRepositoryDateTime } from "@/utils/posts/postScheduleUtils";
import { parseAssigneeKeys } from "@/utils/tasks/taskAssigneeListUtils";
import { toTaskDueColumns } from "@/utils/tasks/taskDueUtils";

/** The form as the tasks API wants it, or what is still missing. */
export function toSubtaskData(values) {
  if (!values.title.trim()) return { ok: false, error: "Enter a title." };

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
      title: values.title.trim(),
      description: values.description.trim(),
      assignee_ids: teamMemberIds,
      client_assignee_ids: clientIds,
      priority: values.priority,
      ...toTaskDueColumns(eta.date, eta.time),
    },
  };
}
