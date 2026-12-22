import { useCallback } from "react";

import { useAuth } from "@/hooks/auth/useAuth";
import { fetchChatInbox } from "@/services/chat/chatInboxService";
import { useFetch } from "@/hooks/shared/useFetch";

const EMPTY = {
  projectThreads: [],
  taskThreads: [],
  mentions: [],
};

export function useChatInbox() {
  const { teamMemberId, clientId, isClient } = useAuth();

  const load = useCallback(() => {
    return fetchChatInbox({
      teamMemberId,
      clientId,
      isClientPortal: isClient,
    });
  }, [clientId, isClient, teamMemberId]);

  const { data, isLoading, error, reload } = useFetch(load, EMPTY);

  return {
    inbox: data,
    isLoading,
    error,
    reload,
    mentionCount: data.mentions.length,
    taskCount: data.taskThreads.length,
    projectCount: data.projectThreads.length,
  };
}
