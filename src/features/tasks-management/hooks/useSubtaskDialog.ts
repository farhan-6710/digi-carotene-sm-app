import { useCallback } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { useSubtaskDialogSave } from "@/features/tasks-management/hooks/useSubtaskDialogSave";
import type { UseSubtaskDialogOptions } from "@/features/tasks-management/types/taskDialogHooks";
import type { Subtask } from "@/features/tasks-management/types/types";
import {
  emptySubtaskFormValues,
  subtaskToFormValues,
  type SubtaskFormValues,
} from "@/features/tasks-management/utils/subtaskFormUtils";
import { deleteSubtask } from "@/services/tasks/subtasksService";
import { useFormDialogState } from "@/shared/hooks/useFormDialogState";

export function useSubtaskDialog({
  parentTaskId,
  reload,
  setError,
}: UseSubtaskDialogOptions) {
  const { teamMemberId, clientId } = useAuth();
  const {
    isOpen, editingId, values, setValues, isSaving,
    handleOpenChange, openAdd, openEdit, runSave, runRemove,
  } = useFormDialogState<SubtaskFormValues>({
    emptyValues: emptySubtaskFormValues,
    reload,
    setError,
    saveErrorMessage: "Failed to save subtask.",
    deleteErrorMessage: "Failed to delete subtask.",
  });

  const onFieldChange = useCallback(
    <K extends keyof SubtaskFormValues>(field: K, value: SubtaskFormValues[K]) => {
      setValues((current) => ({ ...current, [field]: value }));
    },
    [setValues],
  );

  /** Called straight from a button's onClick: never pass the click event on as form values. */
  const openAddDialog = useCallback(() => openAdd(), [openAdd]);

  const openEditDialog = useCallback(
    (subtask: Subtask) => openEdit(subtask.id, subtaskToFormValues(subtask)),
    [openEdit],
  );

  const saveSubtask = useSubtaskDialogSave({
    values, editingId, parentTaskId, teamMemberId, setError, runSave,
  });

  return {
    openAddDialog,
    openEditDialog,
    dialog: {
      open: isOpen,
      onOpenChange: handleOpenChange,
      isEditing: Boolean(editingId),
      isSaving,
      values,
      currentTeamMemberId: teamMemberId,
      currentClientId: clientId,
      onFieldChange,
      onSave: () => void saveSubtask(),
      onDelete:
        editingId
          ? () =>
              void runRemove(async (id) => {
                await deleteSubtask(id);
                return "Subtask deleted.";
              })
          : undefined,
    },
  };
}
