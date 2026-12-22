import { encodeProjectKey } from "@/features/sm-projects/utils/projectKindUtils";
import {
  toPostDateTimeValue,
  toRepositoryDateTime,
} from "@/features/posts-management/utils/postScheduleUtils";
import { isTaskOverdue } from "@/features/tasks-management/utils/rescheduleUtils";
import { assigneeKeysFrom } from "@/features/tasks-management/utils/taskAssigneeListUtils";
import { followerKeysFromTask } from "@/features/tasks-management/utils/taskFollowerUtils";

export const emptyTaskFormValues = () => ({
  projectKey: "",
  assigneeKeys: [],
  title: "",
  description: "",
  followerKeys: [],
  priority: "medium",
  eta: null,
  clientVisible: false,
  type: "other",
});

export function taskToFormValues(task) {
  const projectKey = task.other_project_id
    ? encodeProjectKey("other", task.other_project_id)
    : task.dev_project_id
      ? encodeProjectKey("dev", task.dev_project_id)
      : task.sm_project_id
        ? encodeProjectKey("sm", task.sm_project_id)
        : "";

  return {
    projectKey,
    assigneeKeys: assigneeKeysFrom(task.assignees, task.assigned_to_team_member_id, task.client_id),
    version: task.version,
    clientVisible: task.client_visible,
    type: task.type,
    title: task.title,
    description: task.description ?? "",
    followerKeys: followerKeysFromTask(task),
    priority: task.priority,
    eta: toPostDateTimeValue(task.eta_date, task.eta_time),
  };
}

export function validateTaskForm(values) {
  if (!values.projectKey) return "Select a project.";
  if (!values.title.trim()) return "Enter a title.";
  if (values.assigneeKeys.length === 0) {
    return "Assign to at least one teammate or client.";
  }
  if (!toRepositoryDateTime(values.eta)) {
    return "ETA requires both date and time.";
  }
  return null;
}

/** True when the ETA in the form has already passed. */
export function isFormDuePast(values, now) {
  const eta = toRepositoryDateTime(values.eta);
  return Boolean(eta) && isTaskOverdue({ eta_date: eta?.date ?? "", eta_time: eta?.time ?? "", status: "todo" }, now);
}
