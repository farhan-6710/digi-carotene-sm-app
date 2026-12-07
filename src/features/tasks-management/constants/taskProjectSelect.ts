import type { ProjectKind } from "@/features/sm-projects/types/types";

/** Group headings in the task project picker, in display order. */
export const TASK_PROJECT_GROUPS: Record<ProjectKind, string> = {
  sm: "Social media projects",
  dev: "Development projects",
  other: "Other projects",
};
