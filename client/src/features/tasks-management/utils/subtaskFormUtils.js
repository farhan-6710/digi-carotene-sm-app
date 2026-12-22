import {
  toPostDateTimeValue,
  toRepositoryDateTime,
} from "@/features/posts-management/utils/postScheduleUtils";
import { assigneeKeysFrom } from "@/features/tasks-management/utils/taskAssigneeListUtils";

export const emptySubtaskFormValues = () => ({
  assigneeKeys: [],
  title: "",
  description: "",
  priority: "medium",
  eta: null,
});

export function subtaskToFormValues(subtask) {
  return {
    assigneeKeys: assigneeKeysFrom(subtask.assignees, subtask.assigned_to_team_member_id, subtask.assigned_to_client_id),
    version: subtask.version,
    title: subtask.title,
    description: subtask.description,
    priority: subtask.priority,
    eta: toPostDateTimeValue(subtask.eta_date, subtask.eta_time),
  };
}

export function validateSubtaskForm(values) {
  if (!values.title.trim()) return "Enter a title.";
  if (values.assigneeKeys.length === 0) {
    return "Assign to at least one teammate or client.";
  }
  if (!toRepositoryDateTime(values.eta)) {
    return "ETA requires both date and time.";
  }
  return null;
}
