import { useCallback } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import type { UseTaskDialogOptions } from "@/features/tasks-management/types/taskDialogHooks";
import type { Task } from "@/features/tasks-management/types/types";
import { buildTaskSavePayload } from "@/features/tasks-management/utils/taskDialogSaveUtils";
import { applyTaskFormFieldChange } from "@/features/tasks-management/utils/taskDialogFieldUtils";
import {
  emptyTaskFormValues,
  taskToFormValues,
  validateTaskForm,
  type TaskFormValues,
} from "@/features/tasks-management/utils/taskFormUtils";
import {
  createTask,
  deleteTask,
  updateTask,
} from "@/services/tasks/taskMutationsService";
import { useFormDialogState } from "@/shared/hooks/useFormDialogState";

export function useTaskDialog({ reload, setError }: UseTaskDialogOptions) {
  const { teamMemberId } = useAuth();
  const {
    isOpen, editingId, values, setValues, isSaving,
    handleOpenChange, openAdd, openEdit, runSave, runRemove,
  } = useFormDialogState<TaskFormValues>({
    emptyValues: emptyTaskFormValues,
    reload,
    setError,
    saveErrorMessage: "Failed to save task.",
    deleteErrorMessage: "Failed to delete task.",
  });

  const onFieldChange = useCallback(
    <K extends keyof TaskFormValues>(field: K, value: TaskFormValues[K]) => {
      setValues((current) => applyTaskFormFieldChange(current, field, value));
    },
    [setValues],
  );

  const openAddDialog = useCallback(
    (options?: { projectKey?: string }) => {
      const projectKey = options?.projectKey?.trim() ?? "";
      openAdd({
        ...emptyTaskFormValues(),
        ...(projectKey ? { projectKey } : {}),
      });
    },
    [openAdd],
  );

  const openEditDialog = useCallback(
    (task: Task) => openEdit(task.id, taskToFormValues(task)),
    [openEdit],
  );

  const saveTask = useCallback(async () => {
    if (!teamMemberId) return;
    const validationError = validateTaskForm(values);
    if (validationError) {
      setError(validationError);
      return;
    }
    const built = buildTaskSavePayload(values);
    if (!built.ok) {
      setError(built.error);
      return;
    }
    await runSave(async () => {
      const { value: payload } = built;
      if (editingId) {
        await updateTask(editingId, { ...payload, version: values.version });
        return `"${payload.title}" updated successfully.`;
      }
      await createTask(payload, teamMemberId);
      return `"${payload.title}" created successfully.`;
    });
  }, [editingId, runSave, setError, teamMemberId, values]);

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
      onFieldChange,
      onSave: () => void saveTask(),
      onDelete: editingId
        ? () =>
            void runRemove(async (id) => {
              await deleteTask(id);
              return "Task deleted.";
            })
        : undefined,
    },
  };
}
