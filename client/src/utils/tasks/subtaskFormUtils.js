import { toPostDateTimeValue, toDateAndTime } from "@/utils/posts/postScheduleUtils";
import { assigneeKeysFrom, parseTeamMemberKeys } from "@/utils/tasks/taskAssigneeUtils";
import { toTaskDueColumns } from "@/utils/tasks/taskDueUtils";

export const emptySubtaskFormValues = () => ({
  assigneeKeys: [],
  title: "",
  description: "",
  priority: "medium",
  eta: null,
});

export function subtaskToFormValues(subtask) {
  return {
    assigneeKeys: assigneeKeysFrom(subtask.assignees),
    version: subtask.version,
    title: subtask.title,
    description: subtask.description ?? "",
    priority: subtask.priority,
    eta: toPostDateTimeValue(subtask.eta_date, subtask.eta_time),
  };
}

// The form as the tasks API wants it, or what is still missing
export function toSubtaskData(values) {
  if (!values.title.trim()) return { ok: false, error: "Enter a title." };

  const eta = toDateAndTime(values.eta);
  if (!eta) {
    return { ok: false, error: "Pick a due date and time." };
  }

  const assigneeIds = parseTeamMemberKeys(values.assigneeKeys);
  if (assigneeIds.length === 0) {
    return { ok: false, error: "Assign to at least one teammate." };
  }

  return {
    ok: true,
    value: {
      title: values.title.trim(),
      description: values.description.trim(),
      assignee_ids: assigneeIds,
      priority: values.priority,
      ...toTaskDueColumns(eta.date, eta.time),
    },
  };
}
