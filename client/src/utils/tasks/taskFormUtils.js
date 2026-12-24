import { DUE_END_OF_DAY } from "@/constants/tasks/taskForm";
import { encodeProjectKey, projectKeyToTaskProjectIds } from "@/utils/projects/projectKindUtils";
import { toPostDateTimeValue, toDateAndTime } from "@/utils/posts/postScheduleUtils";
import { isTaskOverdue } from "@/utils/tasks/rescheduleUtils";
import {
  assigneeKeysFrom,
  followerKeysFromTask,
  parseTeamMemberKeys,
} from "@/utils/tasks/taskAssigneeUtils";
import { toTaskDueColumns } from "@/utils/tasks/taskDueUtils";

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
    assigneeKeys: assigneeKeysFrom(task.assignees),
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

// True when the due time in the form has already passed
export function isFormDuePast(values, now) {
  const eta = toDateAndTime(values.eta);
  return Boolean(eta) && isTaskOverdue({ eta_date: eta?.date ?? "", eta_time: eta?.time ?? "", status: "todo" }, now);
}

// Change one field. Another project clears its people, and a due date without a time gets the end of the day
export function applyTaskFormFieldChange(current, field, value) {
  const next = { ...current, [field]: value };
  if (field === "projectKey" && value !== current.projectKey) {
    next.assigneeKeys = [];
    next.followerKeys = [];
  }
  if (field === "eta" && value) next.eta = { ...value, time: value.time || DUE_END_OF_DAY };
  if (field === "assigneeKeys") {
    const keys = value;
    next.followerKeys = current.followerKeys.filter(
      (followerKey) => !keys.includes(followerKey),
    );
  }
  return next;
}

// The form as the tasks API wants it, or what is still missing
export function toTaskData(values) {
  const projectIds = projectKeyToTaskProjectIds(values.projectKey);
  if (!projectIds) return { ok: false, error: "Select a project." };
  if (!values.title.trim()) return { ok: false, error: "Enter a title." };

  const assigneeIds = parseTeamMemberKeys(values.assigneeKeys);
  if (assigneeIds.length === 0) {
    return { ok: false, error: "Assign to at least one teammate." };
  }

  const eta = toDateAndTime(values.eta);
  if (!eta) return { ok: false, error: "Pick a due date." };

  return {
    ok: true,
    value: {
      ...projectIds,
      ...toTaskDueColumns(eta.date, eta.time),
      title: values.title.trim(),
      description: values.description,
      assignee_ids: assigneeIds,
      follower_ids: parseTeamMemberKeys(values.followerKeys.filter((key) => !values.assigneeKeys.includes(key))),
      priority: values.priority,
      client_visible: values.clientVisible,
      type: values.type,
    },
  };
}
