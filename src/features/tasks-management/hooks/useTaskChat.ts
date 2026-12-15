import { useMemo } from "react";

import { useChatThread } from "@/features/chat/hooks/useChatThread";
import type { ChatThreadApi } from "@/features/chat/types/chatThread";
import type { UseTaskChatOptions } from "@/features/tasks-management/types/taskChatParts";
import { createTaskComment, deleteTaskComment, updateTaskComment } from "@/services/tasks/taskCommentsService";

/** Chat thread on one task. */
export function useTaskChat({ taskId, chatParticipants, reload, setError }: UseTaskChatOptions) {
  const api = useMemo<ChatThreadApi>(
    () => ({
      create: (body, mentions, author, parentCommentId) =>
        createTaskComment({ taskId, body, parentCommentId, ...author, ...mentions }),
      update: updateTaskComment,
      remove: deleteTaskComment,
      supportsReplies: true,
    }),
    [taskId],
  );
  return useChatThread({ api, chatParticipants, reload, setError });
}
