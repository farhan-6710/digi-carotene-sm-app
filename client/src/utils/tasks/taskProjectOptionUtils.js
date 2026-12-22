import { getProjectDisplayLabel } from "@/utils/projects/projectFormUtils";
import { encodeProjectKey } from "@/utils/projects/projectKindUtils";
import { TASK_PROJECT_GROUPS } from "@/constants/tasks/taskProjectSelect";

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
