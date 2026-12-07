import type { TaskFormValues } from "@/features/tasks-management/utils/taskFormUtils";

/** Apply one field change; clears assignees/deps when the project changes. */
export function applyTaskFormFieldChange<K extends keyof TaskFormValues>(
  current: TaskFormValues,
  field: K,
  value: TaskFormValues[K],
): TaskFormValues {
  const next: TaskFormValues = { ...current, [field]: value };
  if (field === "projectKey" && value !== current.projectKey) {
    next.assigneeKeys = [];
    next.dependencyKeys = [];
  }
  if (field === "assigneeKeys") {
    const keys = value as string[];
    next.dependencyKeys = current.dependencyKeys.filter(
      (dependencyKey) => !keys.includes(dependencyKey),
    );
  }
  return next;
}
