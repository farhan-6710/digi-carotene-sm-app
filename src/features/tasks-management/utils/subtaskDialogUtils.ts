import type { SubtaskFormValues } from "@/features/tasks-management/utils/subtaskFormUtils";

export function canSaveSubtaskDialog(
  values: SubtaskFormValues,
): boolean {
  return (
    values.title.trim().length > 0 &&
    values.description.trim().length > 0 &&
    values.assigneeKeys.length > 0 &&
    Boolean(
      values.eta?.time.trim() &&
        values.eta.day &&
        values.eta.month &&
        values.eta.year,
    )
  );
}

export function subtaskDialogTitle(isEditing: boolean): string {
  return isEditing ? "Edit Subtask" : "Add Subtask";
}
