import { toPostDateTimeValue, toDateAndTime } from "@/utils/posts/postScheduleUtils";
import { toTaskDueColumns } from "@/utils/tasks/rescheduleUtils";

export const emptySubtaskFormValues = () => ({
  assigneeIds: [],
  title: "",
  description: "",
  priority: "medium",
  eta: null,
});

export function subtaskToFormValues(subtask) {
  return {
    assigneeIds: subtask.assignees.map((row) => row.team_member_id),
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
  if (!eta) return { ok: false, error: "Pick a due date and time." };
  if (values.assigneeIds.length === 0) return { ok: false, error: "Assign to at least one teammate." };

  return {
    ok: true,
    value: {
      title: values.title.trim(),
      description: values.description.trim(),
      assignee_ids: values.assigneeIds,
      priority: values.priority,
      ...toTaskDueColumns(eta.date, eta.time),
    },
  };
}
