import { useCallback } from "react";

import { useAuth } from "@/hooks/auth/useAuth";
import { useSubtaskDetailQuery } from "@/hooks/tasks/useSubtaskDetailQuery";
import { useSubtaskDialog } from "@/hooks/tasks/useSubtaskDialog";
import { useTaskFieldSave } from "@/hooks/tasks/useTaskFieldSave";
import { canFullyEditSubtaskAccess } from "@/utils/tasks/subtaskAccessUtils";
import { deleteSubtask } from "@/services/tasks/subtasksService";
import { errorMessage } from "@/utils/shared/errorMessage";
import { showToast } from "@/utils/shared/showToast";

export function useSubtaskView({ taskId, parentId, onChanged, onDeleted }) {
  const { teamRole, teamMemberId, clientId } = useAuth();
  const query = useSubtaskDetailQuery(parentId, taskId);
  const { parentTask, subtask, setError } = query;

  const reloadQuery = query.reload;
  const reload = useCallback(async () => {
    await reloadQuery();
    await onChanged();
  }, [onChanged, reloadQuery]);

  const { openEditDialog, dialog } = useSubtaskDialog({ parentTaskId: parentId, reload, setError });
  const save = useTaskFieldSave({ id: taskId, version: subtask?.version ?? 0, isSubtask: true, reload });
  const canEdit = Boolean(
    subtask && parentTask && canFullyEditSubtaskAccess({ subtask, parentTask, teamRole, teamMemberId, clientId }),
  );

  const remove = async () => {
    try {
      await deleteSubtask(taskId);
      showToast("success", "Subtask deleted.");
      onDeleted();
      await onChanged();
    } catch (error) {
      showToast("error", errorMessage(error, "Could not delete."));
    }
  };

  return { ...query, reload, openEditDialog, dialog, save, canEdit, remove };
}
