import { toRepositoryDateTime } from "@/features/posts-management/utils/postScheduleUtils";
import { projectKeyToTaskProjectIds } from "@/features/sm-projects/utils/projectKindUtils";
import type { CreateTaskInput } from "@/features/tasks-management/types/taskInputs";
import { parseAssigneeKeys } from "@/features/tasks-management/utils/taskAssigneeListUtils";
import { parseDependencyKeys } from "@/features/tasks-management/utils/taskDependencyUtils";
import type { TaskFormValues } from "@/features/tasks-management/utils/taskFormUtils";
import type { Result } from "@/shared/types/result";

/** Build create/update payload from form values, or return a validation error. */
export function buildTaskSavePayload(
  values: TaskFormValues,
): Result<CreateTaskInput> {
  const eta = toRepositoryDateTime(values.eta);
  if (!eta) {
    return { ok: false, error: "ETA requires both date and time." };
  }

  const { teamMemberIds, clientIds } = parseAssigneeKeys(values.assigneeKeys);
  if (teamMemberIds.length === 0 && clientIds.length === 0) {
    return { ok: false, error: "Assign to at least one teammate or client." };
  }

  const projectPayload = projectKeyToTaskProjectIds(values.projectKey);
  if (!projectPayload) {
    return { ok: false, error: "Select a project." };
  }

  const assigneeKeySet = new Set(values.assigneeKeys);
  const { taggedTeamMemberIds, dependencyClientId } = parseDependencyKeys(
    values.dependencyKeys.filter((key) => !assigneeKeySet.has(key)),
  );

  return {
    ok: true,
    value: {
      ...projectPayload,
      title: values.title.trim(),
      description: values.description,
      assigneeTeamMemberIds: teamMemberIds,
      assigneeClientIds: clientIds,
      priority: values.priority,
      etaDate: eta.date,
      etaTime: eta.time,
      taggedTeamMemberIds,
      dependencyClientId,
    },
  };
}
