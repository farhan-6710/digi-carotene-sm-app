import { getProjectDisplayLabel } from "@/utils/projects/projectFormUtils";
import { encodeProjectKey } from "@/utils/projects/projectKindUtils";

// Group headings in the task project picker, in display order
export const TASK_PROJECT_GROUPS = {
  sm: "Social media projects",
  dev: "Development projects",
  other: "Other projects",
};

// Active SM, dev and other projects as picker options, grouped by kind
export function buildTaskProjectOptions(projects) {
  return Object.keys(TASK_PROJECT_GROUPS).flatMap((kind) =>
    projects[kind]
      .filter((project) => project.is_active)
      .map((project) => ({
        value: encodeProjectKey(kind, project.id),
        label: getProjectDisplayLabel(project),
        group: TASK_PROJECT_GROUPS[kind],
      })),
  );
}

// Manager + active project team rows (deduped)
export function getProjectAssociatedMemberIds(project) {
  const ids = new Set([project.manager_id, ...(project.team_member_ids ?? [])]);
  return [...ids];
}
