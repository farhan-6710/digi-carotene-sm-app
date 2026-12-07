import type { SubtaskFormValues } from "@/features/tasks-management/utils/subtaskFormUtils";

export function canSaveSubtaskDialog(
  values: SubtaskFormValues,
  statusOnly: boolean,
): boolean {
  if (statusOnly) return true;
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

export function subtaskDialogTitle(
  statusOnly: boolean,
  isEditing: boolean,
): string {
  if (statusOnly) return "Update status";
  return isEditing ? "Edit Subtask" : "Add Subtask";
}

export function subtaskDialogDescription(statusOnly: boolean): string {
  return statusOnly
    ? "Mark this subtask in progress or completed when you’re done."
    : "Explain what is needed, assign one or more project teammates or the client, set priority, and set an ETA.";
}
