import { useCallback, useMemo } from "react";

import { useAuth } from "@/hooks/auth/useAuth";
import { useSubtasksQuery } from "@/hooks/tasks/useSubtasksQuery";
import { useTaskChat } from "@/hooks/tasks/useTaskChat";
import { useTaskDetailQuery } from "@/hooks/tasks/useTaskDetailQuery";
import { useTaskRealtime } from "@/hooks/tasks/useTaskRealtime";
import { useTaskDialog } from "@/hooks/tasks/useTaskDialog";
import { canEditTaskAccess } from "@/utils/tasks/taskAccessUtils";
import { buildTaskChatParticipants } from "@/utils/tasks/taskChatParticipantsUtils";

/** Everything a task view needs; used by the task page and the drawer. */
export function useTaskDetail(taskId, onChanged) {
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
