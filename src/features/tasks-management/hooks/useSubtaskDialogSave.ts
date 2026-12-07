import { useCallback } from "react";

import type { UseSubtaskDialogSaveOptions } from "@/features/tasks-management/types/taskDialogHooks";
import { buildSubtaskSavePayload } from "@/features/tasks-management/utils/subtaskDialogSaveUtils";
import { validateSubtaskForm } from "@/features/tasks-management/utils/subtaskFormUtils";
import {
  createSubtask,
  updateSubtask,
} from "@/services/tasks/subtasksService";

export function useSubtaskDialogSave({
  values,
  editingId,
  statusOnly,
  parentTaskId,
  teamMemberId,
  clientId,
  setError,
  runSave,
}: UseSubtaskDialogSaveOptions) {
  return useCallback(async () => {
    if ((!teamMemberId && !clientId) || !parentTaskId) return;
    const validationError = validateSubtaskForm(values, { statusOnly });
    if (validationError) {
      setError(validationError);
      return;
    }

    if (editingId && statusOnly) {
      await runSave(async () => {
        await updateSubtask(editingId, { status: values.status });
        return `"${values.title.trim()}" status updated.`;
      });
      return;
    }

    const built = buildSubtaskSavePayload(values, parentTaskId);
    if (!built.ok) {
      setError(built.error);
      return;
    }

    await runSave(async () => {
      const { value: payload } = built;
      if (editingId) {
        await updateSubtask(editingId, { ...payload, status: values.status });
        return `"${payload.title}" updated successfully.`;
      }
      await createSubtask(payload, { teamMemberId, clientId });
      return `"${payload.title}" created successfully.`;
    });
  }, [
    clientId,
    editingId,
    parentTaskId,
    runSave,
    setError,
    statusOnly,
    teamMemberId,
    values,
  ]);
}
