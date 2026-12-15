import { useMemo, useState } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { useChatThread } from "@/features/chat/hooks/useChatThread";
import type { ChatThreadApi } from "@/features/chat/types/chatThread";
import { uploadTaskFiles } from "@/features/tasks-management/hooks/uploadTaskFiles";
import type { UseTaskChatOptions } from "@/features/tasks-management/types/taskChatParts";
import { createTaskComment, deleteTaskComment, updateTaskComment } from "@/services/tasks/taskCommentsService";

/** Chat thread on one task. Files chosen with the paperclip are added to the comment when it is sent. */
export function useTaskChat({ taskId, chatParticipants, reload, setError }: UseTaskChatOptions) {
  const { teamMemberId } = useAuth();
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);

  const api = useMemo<ChatThreadApi>(
    () => ({
      create: async (body, mentions, author, parentCommentId) => {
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
    [taskId, teamMemberId, pendingFiles],
  );
  const thread = useChatThread({ api, chatParticipants, reload, setError });

  const filePicker = {
    pendingFiles,
    onPickFiles: teamMemberId ? (files: File[]) => setPendingFiles((current) => [...current, ...files]) : undefined,
    onRemoveFile: (index: number) => setPendingFiles((current) => current.filter((_, i) => i !== index)),
  };
  return { ...thread, threadProps: { ...thread.threadProps, ...filePicker } };
}
