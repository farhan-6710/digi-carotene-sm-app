import { useCallback } from "react";

import { toSubtaskData } from "@/utils/tasks/subtaskFormData";
import { validateSubtaskForm } from "@/utils/tasks/subtaskFormUtils";
import { createSubtask, updateTask } from "@/services/tasks/tasksService";

export function useSubtaskDialogSave({
  values,
  editingId,
  parentTaskId,
  teamMemberId,
  setError,
  runSave,
}) {
  return useCallback(async () => {
    if (!teamMemberId || !parentTaskId) return;
    const validationError = validateSubtaskForm(values);
    if (validationError) {
      setError(validationError);
      return;
    }

    const built = toSubtaskData(values);
    if (!built.ok) {
      setError(built.error);
      return;
    }

    await runSave(async () => {
      const { value: subtask } = built;
      if (editingId) {
        await updateTask(editingId, { ...subtask, version: values.version });
        return `"${subtask.title}" updated successfully.`;
      }
      await createSubtask(parentTaskId, subtask);
      return `"${subtask.title}" created successfully.`;
    });
  }, [
    editingId,
    parentTaskId,
    runSave,
    setError,
    teamMemberId,
    values,
  ]);
}
