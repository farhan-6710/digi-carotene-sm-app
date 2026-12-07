import type { ProjectKind } from "@/features/sm-projects/types/types";
import { getProjectDisplayLabel } from "@/features/sm-projects/utils/projectFormUtils";
import { encodeProjectKey } from "@/features/sm-projects/utils/projectKindUtils";
import { TASK_PROJECT_GROUPS } from "@/features/tasks-management/constants/taskProjectSelect";
import type { TaskPickableProject, TaskProjectOption } from "@/features/tasks-management/types/taskSelects";

/** Active SM, dev and other projects as picker options, grouped by kind. */
export function buildTaskProjectOptions(
  projects: Record<ProjectKind, TaskPickableProject[]>,
): TaskProjectOption[] {
  return (Object.keys(TASK_PROJECT_GROUPS) as ProjectKind[]).flatMap((kind) =>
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
