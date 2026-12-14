import { useCallback } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { useSubtaskDetailQuery } from "@/features/tasks-management/hooks/useSubtaskDetailQuery";
import { useSubtaskDialog } from "@/features/tasks-management/hooks/useSubtaskDialog";
import { useTaskFieldSave } from "@/features/tasks-management/hooks/useTaskFieldSave";
import type { SubtaskViewProps } from "@/features/tasks-management/types/taskView";
import { canFullyEditSubtaskAccess } from "@/features/tasks-management/utils/subtaskAccessUtils";
import { deleteSubtask } from "@/services/tasks/subtasksService";
import { errorMessage } from "@/shared/utils/errorMessage";
import { showToast } from "@/shared/utils/showToast";

export function useSubtaskView({ taskId, parentId, onChanged, onDeleted }: SubtaskViewProps) {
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
