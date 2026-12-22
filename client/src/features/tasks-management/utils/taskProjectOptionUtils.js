import { getProjectDisplayLabel } from "@/features/sm-projects/utils/projectFormUtils";
import { encodeProjectKey } from "@/features/sm-projects/utils/projectKindUtils";
import { TASK_PROJECT_GROUPS } from "@/features/tasks-management/constants/taskProjectSelect";

/** Active SM, dev and other projects as picker options, grouped by kind. */
export function buildTaskProjectOptions(projects) {
  return Object.keys(TASK_PROJECT_GROUPS).flatMap((kind) =>
    projects[kind]
      .filter((project) => project.is_active)
      .map((project) => ({
        value: encodeProjectKey(kind, project.id),
        label: getProjectDisplayLabel(project),
        group: TASK_PROJECT_GROUPS[kind],
        clientId: project.client_id ?? project.clients?.id ?? null,
      })),
  );
}
