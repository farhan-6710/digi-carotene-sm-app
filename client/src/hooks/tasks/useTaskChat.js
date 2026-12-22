import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { useChatThread } from "@/hooks/chat/useChatThread";
import { uploadTaskFiles } from "@/utils/tasks/uploadTaskFiles";
import { fetchAdminTeamMembers } from "@/services/team/teamMembersService";
import { buildTaskChatParticipants } from "@/utils/tasks/taskChatParticipantsUtils";
import { createTaskComment, deleteTaskComment, updateTaskComment } from "@/services/tasks/taskCommentsService";

/**
 * What TaskChat needs to write on one task. Files chosen with the paperclip are added to the comment when it is sent.
 * reload: loads the comments again.
 */
export function useTaskChat({ task, reload }) {
  const taskId = task.id;
  const { teamMemberId, clientId } = useAuth();
  const [pendingFiles, setPendingFiles] = useState([]);

  // Fetch the admins, who can be mentioned on every task
  const { data: admins } = useQuery({ queryKey: QUERY_KEYS.ADMINS, queryFn: fetchAdminTeamMembers });
  const chatParticipants = useMemo(() => buildTaskChatParticipants(task, { admins }), [task, admins]);

  const api = useMemo(
    () => ({
      create: async (body, mentions, parentCommentId) => {
        const author = { authorTeamMemberId: teamMemberId, authorClientId: teamMemberId ? null : clientId };
        const comment = await createTaskComment({ taskId, body, parentCommentId, ...author, ...mentions });
        if (teamMemberId && pendingFiles.length > 0) {
          await uploadTaskFiles({ taskId, files: pendingFiles, teamMemberId, commentId: comment.id });
          setPendingFiles([]);
        }
        return comment;
      },
      update: updateTaskComment,
      remove: deleteTaskComment,
      supportsReplies: true,
    }),
    [taskId, teamMemberId, clientId, pendingFiles],
  );
  const { threadProps } = useChatThread({ api, chatParticipants, reload });

  const filePicker = {
    pendingFiles,
    onPickFiles: teamMemberId ? (files) => setPendingFiles((current) => [...current, ...files]) : undefined,
    onRemoveFile: (index) => setPendingFiles((current) => current.filter((_, i) => i !== index)),
  };
  return { threadProps: { ...threadProps, ...filePicker, chatParticipants } };
}
