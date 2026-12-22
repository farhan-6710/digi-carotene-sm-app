export function canSaveSubtaskDialog(values) {
  return (
    values.title.trim().length > 0 &&
    values.assigneeKeys.length > 0 &&
    Boolean(
      values.eta?.time.trim() &&
        values.eta.day &&
        values.eta.month &&
        values.eta.year,
    )
  );
}

export function subtaskDialogTitle(isEditing) {
  return isEditing ? "Edit Subtask" : "Add Subtask";
}
