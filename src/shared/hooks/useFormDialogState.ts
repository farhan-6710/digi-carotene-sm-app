import { useCallback, useState } from "react";

import { useAsyncAction } from "@/shared/hooks/useAsyncAction";
import type { ActionToast, UseFormDialogStateOptions } from "@/shared/types/formDialog";
import { showActionToast } from "@/shared/utils/showToast";

/**
 * Shared add / edit / save / delete dialog state.
 * On success: toast → reload → close. On error: setError → error toast; the dialog stays open.
 */
export function useFormDialogState<TValues>({
  emptyValues,
  reload,
  setError,
  saveErrorMessage = "Failed to save.",
  deleteErrorMessage = "Failed to delete.",
  onReset,
}: UseFormDialogStateOptions<TValues>) {
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [values, setValues] = useState<TValues>(emptyValues);

  const reset = useCallback(() => {
    setValues(emptyValues());
    setEditingId(null);
    onReset?.();
  }, [emptyValues, onReset]);

  const handleOpenChange = useCallback(
    (open: boolean) => {
      setIsOpen(open);
      if (!open) reset();
    },
    [reset],
  );

  const openAdd = useCallback(
    (nextValues?: TValues) => {
      reset();
      if (nextValues) setValues(nextValues);
      setIsOpen(true);
    },
    [reset],
  );

  const openEdit = useCallback((id: string, nextValues: TValues) => {
    setEditingId(id);
    setValues(nextValues);
    setIsOpen(true);
  }, []);

  const action = useAsyncAction(setError);
  const { run } = action;

  /** `task` returns the toast to show; on success: toast → reload → close. */
  const runAction = useCallback(
    (task: () => Promise<ActionToast>, errorMessage: string, rethrow?: (err: unknown) => boolean) =>
      run(
        async () => {
          showActionToast(await task());
          await reload();
          handleOpenChange(false);
        },
        { errorMessage, rethrow },
      ),
    [handleOpenChange, reload, run],
  );

  const runSave = useCallback(
    (run: () => Promise<ActionToast>) => runAction(run, saveErrorMessage),
    [runAction, saveErrorMessage],
  );

  const runRemove = useCallback(
    async (run: (id: string) => Promise<string>, rethrow?: (err: unknown) => boolean) => {
      if (!editingId) return;
      await runAction(() => run(editingId), deleteErrorMessage, rethrow);
    },
    [deleteErrorMessage, editingId, runAction],
  );

  return { isOpen, editingId, values, setValues, isSaving: action.isRunning, handleOpenChange, openAdd, openEdit, runSave, runRemove };
}
