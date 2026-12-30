import { END_OF_DAY_TIME } from "@/constants/tasks/taskForm";
import { projectKeyToTaskProjectIds } from "@/utils/projects/projectKindUtils";
import { toPostDateTimeValue, toDateAndTime } from "@/utils/posts/postScheduleUtils";
import { isTaskOverdue, toTaskDueColumns } from "@/utils/tasks/rescheduleUtils";
import { getTaskProjectKey } from "@/utils/tasks/taskProjectFilters";

export const emptyTaskFormValues = () => ({
  projectKey: "",
  assigneeIds: [],
  title: "",
  description: "",
  followerIds: [],
  priority: "medium",
  eta: null,
  clientVisible: false,
  type: "other",
});

export function taskToFormValues(task) {
  return {
    projectKey: getTaskProjectKey(task),
    assigneeIds: task.assignees.map((row) => row.team_member_id),
    version: task.version,
    clientVisible: task.client_visible,
    type: task.type,
    title: task.title,
    description: task.description ?? "",
    followerIds: task.followers.map((member) => member.id),
    priority: task.priority,
    eta: toPostDateTimeValue(task.eta_date, task.eta_time),
  };
}

// True when the due time in the form has already passed
export function isFormDuePast(values, now) {
  const eta = toDateAndTime(values.eta);
  return Boolean(eta) && isTaskOverdue({ eta_date: eta.date, eta_time: eta.time, status: "todo" }, now);
}

// Change one field. Another project clears its people, and a due date without a time gets the end of the day
export function applyTaskFormFieldChange(current, field, value) {
  const next = { ...current, [field]: value };
  if (field === "projectKey" && value !== current.projectKey) {
    next.assigneeIds = [];
    next.followerIds = [];
  }
  if (field === "eta" && value) next.eta = { ...value, time: value.time || END_OF_DAY_TIME };
  // Who does the task does not have to follow it
  if (field === "assigneeIds") next.followerIds = current.followerIds.filter((id) => !value.includes(id));
  return next;
}

// The form as the tasks API wants it, or what is still missing
export function toTaskData(values) {
  const projectIds = projectKeyToTaskProjectIds(values.projectKey);
  if (!projectIds) return { ok: false, error: "Select a project." };
  if (!values.title.trim()) return { ok: false, error: "Enter a title." };

  if (values.assigneeIds.length === 0) return { ok: false, error: "Assign to at least one teammate." };

  const eta = toDateAndTime(values.eta);
  if (!eta) return { ok: false, error: "Pick a due date." };

  return {
    ok: true,
    value: {
      ...projectIds,
      ...toTaskDueColumns(eta.date, eta.time),
      title: values.title.trim(),
      description: values.description,
      assignee_ids: values.assigneeIds,
      follower_ids: values.followerIds.filter((id) => !values.assigneeIds.includes(id)),
      priority: values.priority,
      client_visible: values.clientVisible,
      type: values.type,
    },
  };
}
