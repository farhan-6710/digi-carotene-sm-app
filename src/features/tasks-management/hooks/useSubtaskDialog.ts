import { useCallback, useState } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { useSubtaskDialogSave } from "@/features/tasks-management/hooks/useSubtaskDialogSave";
import type { UseSubtaskDialogOptions } from "@/features/tasks-management/types/taskDialogHooks";
import type { Subtask } from "@/features/tasks-management/types/types";
import { canFullyEditSubtaskAccess } from "@/features/tasks-management/utils/subtaskAccessUtils";
import {
  emptySubtaskFormValues,
  subtaskToFormValues,
  type SubtaskFormValues,
} from "@/features/tasks-management/utils/subtaskFormUtils";
import { deleteSubtask } from "@/services/tasks/subtasksService";
import { useFormDialogState } from "@/shared/hooks/useFormDialogState";

export function useSubtaskDialog({
  parentTask,
  parentTaskId,
  reload,
  setError,
}: UseSubtaskDialogOptions) {
  const { teamRole, teamMemberId, clientId } = useAuth();
  const [statusOnly, setStatusOnly] = useState(false);
  const {
    isOpen, editingId, values, setValues, isSaving,
    handleOpenChange: formOpenChange, openAdd, openEdit, runSave, runRemove,
  } = useFormDialogState<SubtaskFormValues>({
    emptyValues: emptySubtaskFormValues,
    reload,
    setError,
    saveErrorMessage: "Failed to save subtask.",
    deleteErrorMessage: "Failed to delete subtask.",
  });

  const handleOpenChange = useCallback(
    (open: boolean) => {
      formOpenChange(open);
      if (!open) setStatusOnly(false);
    },
    [formOpenChange],
  );

  const onFieldChange = useCallback(
    <K extends keyof SubtaskFormValues>(field: K, value: SubtaskFormValues[K]) => {
      setValues((current) => ({ ...current, [field]: value }));
    },
    [setValues],
  );

  const openAddDialog = useCallback(() => {
    setStatusOnly(false);
    openAdd();
  }, [openAdd]);

  const openEditDialog = useCallback(
    (subtask: Subtask) => {
      const fullEdit = parentTask
        ? canFullyEditSubtaskAccess({
            subtask, parentTask, teamRole, teamMemberId, clientId,
          })
        : false;
      setStatusOnly(!fullEdit);
      openEdit(subtask.id, subtaskToFormValues(subtask));
    },
    [clientId, openEdit, parentTask, teamMemberId, teamRole],
  );

  const saveSubtask = useSubtaskDialogSave({
    values, editingId, statusOnly, parentTaskId, teamMemberId, clientId, setError, runSave,
  });

  return {
    openAddDialog,
    openEditDialog,
    dialog: {
      open: isOpen,
      onOpenChange: handleOpenChange,
      isEditing: Boolean(editingId),
      statusOnly,
      isSaving,
      values,
      currentTeamMemberId: teamMemberId,
      currentClientId: clientId,
      onFieldChange,
      onSave: () => void saveSubtask(),
      onDelete:
        editingId && !statusOnly
          ? () =>
              void runRemove(async (id) => {
                await deleteSubtask(id);
                return "Subtask deleted.";
              })
          : undefined,
    },
  };
}
