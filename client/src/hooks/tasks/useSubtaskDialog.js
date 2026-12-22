import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { useAuth } from "@/hooks/auth/useAuth";
import { useSubtaskDialogSave } from "@/hooks/tasks/useSubtaskDialogSave";
import {
  emptySubtaskFormValues,
  subtaskToFormValues,
} from "@/utils/tasks/subtaskFormUtils";
import { deleteTask } from "@/services/tasks/tasksService";
import { refreshTasks } from "@/utils/tasks/refreshTasks";
import { useFormDialogState } from "@/hooks/shared/useFormDialogState";

export function useSubtaskDialog({
  parentTaskId,
  reload,
  setError,
}) {
  const queryClient = useQueryClient();
  const { teamMemberId, clientId } = useAuth();
  const {
    isOpen, editingId, values, setValues, isSaving,
    handleOpenChange, openAdd, openEdit, runSave, runRemove,
  } = useFormDialogState({
    emptyValues: emptySubtaskFormValues,
    reload: () => Promise.all([refreshTasks(queryClient), reload()]),
    setError,
    saveErrorMessage: "Failed to save subtask.",
    deleteErrorMessage: "Failed to delete subtask.",
  });

  const onFieldChange = useCallback(
    (field, value) => {
      setValues((current) => ({ ...current, [field]: value }));
    },
    [setValues],
  );

  /** Called straight from a button's onClick: never pass the click event on as form values. */
  const openAddDialog = useCallback(() => openAdd(), [openAdd]);

  const openEditDialog = useCallback(
    (subtask) => openEdit(subtask.id, subtaskToFormValues(subtask)),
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
                await deleteTask(id);
                return "Subtask deleted.";
              })
          : undefined,
    },
  };
}
