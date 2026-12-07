import { useMemo } from "react";

import { useChatThread } from "@/features/chat/hooks/useChatThread";
import type { ChatThreadApi, UseProjectChatOptions } from "@/features/chat/types/chatThread";
import {
  createProjectMessage,
  deleteProjectMessage,
  updateProjectMessage,
} from "@/services/chat/projectMessagesService";

/** Chat thread on one SM project. */
export function useProjectChat({ smProjectId, chatParticipants, reload, setError }: UseProjectChatOptions) {
  const api = useMemo<ChatThreadApi>(
    () => ({
      create: (body, mentions, author) => createProjectMessage({ smProjectId, body, ...author, ...mentions }),
      update: updateProjectMessage,
      remove: deleteProjectMessage,
    }),
    [smProjectId],
  );
  return useChatThread({ api, chatParticipants, reload, setError });
}
