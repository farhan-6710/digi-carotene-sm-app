import { useCallback, useState } from "react";

import { useAsyncAction } from "@/hooks/shared/useAsyncAction";
import { showActionToast } from "@/utils/shared/showToast";

/**
 * Shared add / edit / save / delete dialog state.
 * On success: toast → reload → close. On error: setError → error toast; the dialog stays open.
 */
export function useFormDialogState({
  emptyValues,
  reload,
  setError,
  saveErrorMessage = "Failed to save.",
  deleteErrorMessage = "Failed to delete.",
  onReset,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [values, setValues] = useState(emptyValues);

  const reset = useCallback(() => {
    setValues(emptyValues());
    setEditingId(null);
    onReset?.();
  }, [emptyValues, onReset]);

  const handleOpenChange = useCallback(
    (open) => {
      setIsOpen(open);
      if (!open) reset();
    },
    [reset],
  );

  const openAdd = useCallback(
    (nextValues) => {
      reset();
      if (nextValues) setValues(nextValues);
      setIsOpen(true);
    },
    [reset],
  );

  const openEdit = useCallback((id, nextValues) => {
    setEditingId(id);
    setValues(nextValues);
    setIsOpen(true);
  }, []);

  const action = useAsyncAction(setError);
  const { run } = action;

  /** `task` returns the toast to show; on success: toast → reload → close. */
  const runAction = useCallback(
    (task, errorMessage, rethrow) =>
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
    (run) => runAction(run, saveErrorMessage),
    [runAction, saveErrorMessage],
  );

  const runRemove = useCallback(
    async (run, rethrow) => {
      if (!editingId) return;
      await runAction(() => run(editingId), deleteErrorMessage, rethrow);
    },
    [deleteErrorMessage, editingId, runAction],
  );

  return { isOpen, editingId, values, setValues, isSaving: action.isRunning, handleOpenChange, openAdd, openEdit, runSave, runRemove };
}
