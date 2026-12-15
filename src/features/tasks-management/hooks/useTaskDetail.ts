import { useCallback, useMemo } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { useSubtasksQuery } from "@/features/tasks-management/hooks/useSubtasksQuery";
import { useTaskChat } from "@/features/tasks-management/hooks/useTaskChat";
import { useTaskDetailQuery } from "@/features/tasks-management/hooks/useTaskDetailQuery";
import { useTaskRealtime } from "@/features/tasks-management/hooks/useTaskRealtime";
import { useTaskDialog } from "@/features/tasks-management/hooks/useTaskDialog";
import { canEditTaskAccess } from "@/features/tasks-management/utils/taskAccessUtils";
import { buildTaskChatParticipants } from "@/features/tasks-management/utils/taskChatParticipantsUtils";

/** Everything a task view needs; used by the task page and the drawer. */
export function useTaskDetail(taskId: string, onChanged?: () => Promise<void>) {
  const { teamMemberId, teamRole } = useAuth();
  const query = useTaskDetailQuery(taskId);
  const { task, adminMembers, setError } = query;
  const { subtasks } = useSubtasksQuery(taskId);

  const reloadTask = query.reload;
  const reload = useCallback(async () => {
    await reloadTask();
    await onChanged?.();
  }, [onChanged, reloadTask]);

  const reloadTaskAndNotify = useCallback(() => void reloadTask(), [reloadTask]);
  useTaskRealtime({ taskId, onTaskChange: reloadTaskAndNotify, onCommentChange: reloadTaskAndNotify });

  const { openEditDialog, dialog } = useTaskDialog({ reload, setError });
  const chatParticipants = useMemo(
    () => (task ? buildTaskChatParticipants(task, { admins: adminMembers }) : []),
    [adminMembers, task],
  );
  const chatSubtasks = useMemo(() => subtasks.map(({ id, title }) => ({ id, title })), [subtasks]);
  const chat = useTaskChat({ taskId, chatParticipants, reload, setError });
  const canEdit = task ? canEditTaskAccess({ task, teamRole, teamMemberId }) : false;

  return { ...query, reload, teamMemberId, canEdit, chat, chatParticipants, chatSubtasks, openEditDialog, dialog };
}
