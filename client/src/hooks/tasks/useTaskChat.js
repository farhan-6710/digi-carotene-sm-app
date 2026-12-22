import { useMemo, useState } from "react";

import { useAuth } from "@/hooks/auth/useAuth";
import { useChatThread } from "@/hooks/chat/useChatThread";
import { uploadTaskFiles } from "@/utils/tasks/uploadTaskFiles";
import { createTaskComment, deleteTaskComment, updateTaskComment } from "@/services/tasks/taskCommentsService";

/** Chat thread on one task. Files chosen with the paperclip are added to the comment when it is sent. */
export function useTaskChat({ taskId, chatParticipants, reload, setError }) {
  const { teamMemberId, clientId } = useAuth();
  const [pendingFiles, setPendingFiles] = useState([]);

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
  const { threadProps } = useChatThread({ api, chatParticipants, reload, setError });

  const filePicker = {
    pendingFiles,
    onPickFiles: teamMemberId ? (files) => setPendingFiles((current) => [...current, ...files]) : undefined,
    onRemoveFile: (index) => setPendingFiles((current) => current.filter((_, i) => i !== index)),
  };
  return { threadProps: { ...threadProps, ...filePicker } };
}
