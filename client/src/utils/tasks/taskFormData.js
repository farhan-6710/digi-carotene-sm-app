import { toRepositoryDateTime } from "@/utils/posts/postScheduleUtils";
import { projectKeyToTaskProjectIds } from "@/utils/projects/projectKindUtils";
import { parseAssigneeKeys } from "@/utils/tasks/taskAssigneeListUtils";
import { toTaskDueColumns } from "@/utils/tasks/taskDueUtils";
import { parseFollowerKeys } from "@/utils/tasks/taskFollowerUtils";

/** The form as the tasks API wants it, or what is still missing. */
export function toTaskData(values) {
  const projectIds = projectKeyToTaskProjectIds(values.projectKey);
  if (!projectIds) return { ok: false, error: "Select a project." };
  if (!values.title.trim()) return { ok: false, error: "Enter a title." };

  const { teamMemberIds, clientIds } = parseAssigneeKeys(values.assigneeKeys);
  if (teamMemberIds.length === 0 && clientIds.length === 0) {
    return { ok: false, error: "Assign to at least one teammate." };
  }

  const eta = toRepositoryDateTime(values.eta);
  if (!eta) return { ok: false, error: "ETA requires both date and time." };

  return {
    ok: true,
    value: {
      ...projectIds,
      ...toTaskDueColumns(eta.date, eta.time),
      title: values.title.trim(),
      description: values.description,
      assignee_ids: teamMemberIds,
      client_assignee_ids: clientIds,
      follower_ids: parseFollowerKeys(values.followerKeys.filter((key) => !values.assigneeKeys.includes(key))),
      priority: values.priority,
      client_visible: values.clientVisible,
      type: values.type,
    },
  };
}
