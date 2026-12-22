import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { useChatThread } from "@/hooks/chat/useChatThread";
import { createTaskComment, deleteTaskComment, updateTaskComment } from "@/services/tasks/taskCommentsService";
import { fetchAdminTeamMembers } from "@/services/team/teamMembersService";
import { buildTaskChatParticipants } from "@/utils/tasks/taskChatParticipantsUtils";
import { uploadTaskFiles } from "@/utils/tasks/uploadTaskFiles";

// What TaskChat needs to write on one task, for the team and the client portal. Files chosen with the paperclip are
// added when the comment is saved. A file that fails does not send the comment again
export function useTaskChat({ task }) {
  const queryClient = useQueryClient();
  const { teamMemberId } = useAuth();
  const [pendingFiles, setPendingFiles] = useState([]);

  // Fetch the admins, who can be mentioned on every task
  const { data: admins } = useQuery({ queryKey: QUERY_KEYS.ADMINS, queryFn: fetchAdminTeamMembers });
  const chatParticipants = useMemo(() => buildTaskChatParticipants(task, { admins }), [task, admins]);

  async function createComment(data, parentId) {
    const comment = await createTaskComment(task.id, { ...data, parent_comment_id: parentId });
    if (pendingFiles.length === 0) return;
    await uploadTaskFiles({ taskId: task.id, commentId: comment.id, files: pendingFiles });
    setPendingFiles([]);
    await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TASK_ATTACHMENTS(task.id) });
  }

  const threadProps = useChatThread({
    createMessage: createComment,
    updateMessage: updateTaskComment,
    deleteMessage: deleteTaskComment,
    canReply: true,
    chatParticipants,
    reload: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TASK_COMMENTS(task.id) }),
  });

  return {
    ...threadProps,
    chatParticipants,
    pendingFiles,
    // Clients can't add files
    onPickFiles: teamMemberId ? (files) => setPendingFiles((current) => [...current, ...files]) : undefined,
    onRemoveFile: (index) => setPendingFiles((current) => current.filter((_, i) => i !== index)),
  };
}
