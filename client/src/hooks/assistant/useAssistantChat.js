import { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { EMPTY_CHAT } from "@/utils/assistant/assistantChat";
import { loadChat, saveChat } from "@/utils/assistant/assistantSessionStorage";

const openChat = (chatScope) => ({ ...EMPTY_CHAT, ...loadChat(chatScope) });

// The chat about what is open now. Every page has its own launcher, so the chats live in the query cache: an answer
// that is on its way reaches its own chat, also after the user went to another page
export function useAssistantChat(chatScope) {
  const queryClient = useQueryClient();
  const { data: chat } = useQuery({
    queryKey: QUERY_KEYS.ASSISTANT_CHAT(chatScope),
    queryFn: () => openChat(chatScope),
    initialData: () => openChat(chatScope),
    staleTime: Infinity,
    gcTime: Infinity,
  });

  const getChat = useCallback(
    (scope) => queryClient.getQueryData(QUERY_KEYS.ASSISTANT_CHAT(scope)),
    [queryClient],
  );

  // Change any chat and save it. After signing out the chat is gone, and a late answer is dropped
  const changeChat = useCallback(
    (scope, change) => {
      const current = getChat(scope);
      if (!current) return;
      const next = { ...current, ...change(current) };
      queryClient.setQueryData(QUERY_KEYS.ASSISTANT_CHAT(scope), next);
      saveChat(scope, next);
    },
    [getChat, queryClient],
  );

  return { chat, getChat, changeChat };
}
