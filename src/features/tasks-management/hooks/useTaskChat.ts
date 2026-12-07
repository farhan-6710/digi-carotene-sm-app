import { useMemo } from "react";

import { useChatThread } from "@/features/chat/hooks/useChatThread";
import type { ChatThreadApi } from "@/features/chat/types/chatThread";
import type { UseTaskChatOptions } from "@/features/tasks-management/types/taskChatParts";
import { createTaskMessage, deleteTaskMessage, updateTaskMessage } from "@/services/tasks/taskMessagesService";

/** Chat thread on one task. */
export function useTaskChat({ taskId, chatParticipants, reload, setError }: UseTaskChatOptions) {
  const api = useMemo<ChatThreadApi>(
    () => ({
      create: (body, mentions, author) => createTaskMessage({ taskId, body, ...author, ...mentions }),
      update: updateTaskMessage,
      remove: deleteTaskMessage,
    }),
    [taskId],
  );
  return useChatThread({ api, chatParticipants, reload, setError });
}
