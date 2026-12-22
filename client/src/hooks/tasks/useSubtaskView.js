import { useAuth } from "@/hooks/auth/useAuth";
import { useSubtaskDetailQuery } from "@/hooks/tasks/useSubtaskDetailQuery";
import { useSubtaskDialog } from "@/hooks/tasks/useSubtaskDialog";
import { useTaskFieldSave } from "@/hooks/tasks/useTaskFieldSave";
import { canFullyEditSubtaskAccess } from "@/utils/tasks/subtaskAccessUtils";

export function useSubtaskView({ taskId, parentId }) {
  const { teamRole, teamMemberId, clientId } = useAuth();
  const query = useSubtaskDetailQuery(parentId, taskId);
  const { parentTask, subtask, reload, setError } = query;

  const { openEditDialog, dialog } = useSubtaskDialog({ parentTaskId: parentId, reload, setError });
  const save = useTaskFieldSave({ id: taskId, version: subtask?.version ?? 0, reload });
  const canEdit = Boolean(
    subtask && parentTask && canFullyEditSubtaskAccess({ subtask, parentTask, teamRole, teamMemberId, clientId }),
  );

  return { ...query, openEditDialog, dialog, save, canEdit };
}
