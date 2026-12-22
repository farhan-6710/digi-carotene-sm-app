import { toPostDateTimeValue } from "@/utils/posts/postScheduleUtils";
import { assigneeKeysFrom } from "@/utils/tasks/taskAssigneeListUtils";

export const emptySubtaskFormValues = () => ({
  assigneeKeys: [],
  title: "",
  description: "",
  priority: "medium",
  eta: null,
});

export function subtaskToFormValues(subtask) {
  return {
    assigneeKeys: assigneeKeysFrom(subtask.assignees, subtask.assigned_to_team_member_id, subtask.client_id),
    version: subtask.version,
    title: subtask.title,
    description: subtask.description ?? "",
    priority: subtask.priority,
    eta: toPostDateTimeValue(subtask.eta_date, subtask.eta_time),
  };
}
