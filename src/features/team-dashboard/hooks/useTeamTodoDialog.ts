import { useCallback } from "react";

import type { TeamTodoFormValues, UseTeamTodoDialogOptions } from "@/features/team-dashboard/types/teamTodoForm";
import type { TeamTodo } from "@/features/team-dashboard/types/types";
import {
  EMPTY_TEAM_TODO_FORM,
  teamTodoToFormValues,
  toTeamTodoInput,
} from "@/features/team-dashboard/utils/teamTodoFormUtils";
import { createTeamTodo, deleteTeamTodo, updateTeamTodo } from "@/services/dashboard/teamTodosService";
import { useAsyncAction } from "@/shared/hooks/useAsyncAction";
import { useFormDialogState } from "@/shared/hooks/useFormDialogState";

const emptyTodoValues = () => EMPTY_TEAM_TODO_FORM;

/** Add / edit / delete for the current member's to-dos (dialog plus delete from the list). */
export function useTeamTodoDialog({ teamMemberId, reload, setError }: UseTeamTodoDialogOptions) {
  const form = useFormDialogState<TeamTodoFormValues>({
    emptyValues: emptyTodoValues,
    reload,
    setError,
    saveErrorMessage: "Failed to save to-do.",
    deleteErrorMessage: "Failed to delete to-do.",
  });
  const listDelete = useAsyncAction(setError);
  const { values, setValues, editingId, runSave, runRemove, openAdd, openEdit } = form;

  const onSave = useCallback(async () => {
    const input = toTeamTodoInput(values);
    if (!teamMemberId || !input) return;
    await runSave(async () => {
      if (editingId) {
        await updateTeamTodo(editingId, input);
        return "To-do updated.";
      }
      await createTeamTodo(teamMemberId, input);
      return "To-do added.";
    });
  }, [editingId, runSave, teamMemberId, values]);

  const onDelete = useCallback(
    () =>
      runRemove(async (todoId) => {
        await deleteTeamTodo(todoId);
        return "To-do deleted.";
      }),
    [runRemove],
  );

  /** Delete from the list (outside the dialog). Resolves true when deleted. */
  const removeTodo = useCallback(
    (todoId: string) =>
      listDelete.run(
        async () => {
          await deleteTeamTodo(todoId);
          await reload();
          return "To-do deleted.";
        },
        { errorMessage: "Failed to delete to-do." },
      ),
    [listDelete, reload],
  );

  return {
    open: form.isOpen,
    onOpenChange: form.handleOpenChange,
    isEditing: editingId !== null,
    isSaving: form.isSaving || listDelete.isRunning,
    values,
    onFieldChange: <K extends keyof TeamTodoFormValues>(field: K, value: TeamTodoFormValues[K]) =>
      setValues((current) => ({ ...current, [field]: value })),
    onSave,
    onDelete: editingId ? onDelete : undefined,
    openAddDialog: useCallback(() => openAdd(), [openAdd]),
    openEditDialog: useCallback((todo: TeamTodo) => openEdit(todo.id, teamTodoToFormValues(todo)), [openEdit]),
    removeTodo,
  };
}
