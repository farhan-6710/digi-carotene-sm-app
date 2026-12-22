import { useMemo } from "react";

import { useAuth } from "@/hooks/auth/useAuth";
import { useSubtasksQuery } from "@/hooks/tasks/useSubtasksQuery";
import { useTaskChat } from "@/hooks/tasks/useTaskChat";
import { useTaskDetailQuery } from "@/hooks/tasks/useTaskDetailQuery";
import { useTaskRealtime } from "@/hooks/tasks/useTaskRealtime";
import { canEditTaskAccess } from "@/utils/tasks/taskAccessUtils";
import { buildTaskChatParticipants } from "@/utils/tasks/taskChatParticipantsUtils";

/** Everything a task view needs; used by the task page and the drawer. */
export function useTaskDetail(taskId) {
  const { teamMemberId, teamRole } = useAuth();
  const query = useTaskDetailQuery(taskId);
  const { task, adminMembers, reload, setError } = query;
  const { subtasks } = useSubtasksQuery(taskId);

  useTaskRealtime({ taskId, onTaskChange: reload, onCommentChange: reload });

  const chatParticipants = useMemo(
    () => (task ? buildTaskChatParticipants(task, { admins: adminMembers }) : []),
    [adminMembers, task],
  );
  const chatSubtasks = useMemo(() => subtasks.map(({ id, title }) => ({ id, title })), [subtasks]);
  const chat = useTaskChat({ taskId, chatParticipants, reload, setError });
  const canEdit = task ? canEditTaskAccess({ task, teamRole, teamMemberId }) : false;

  return { ...query, teamMemberId, canEdit, chat, chatParticipants, chatSubtasks };
}
