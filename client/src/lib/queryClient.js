import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { removeChats } from "@/utils/assistant/assistantSessionStorage";

// Holds everything loaded from the server. Every failure is logged here, so pages only show a message.
export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => console.error(`Failed to load ${query.queryKey[0]}:`, error),
  }),
  mutationCache: new MutationCache({
    onError: (error) => console.error("Failed to save:", error),
  }),
  defaultOptions: {
    // "always" also tries while offline, so the user sees an error instead of endless loading
    queries: { retry: 1, refetchOnWindowFocus: false, networkMode: "always" },
    mutations: { networkMode: "always" },
  },
});

// Never keep one account's data for the next person who signs in. A shared page needs no login, so it stays:
// removing its data while it loads would leave the page loading forever
export function forgetAccountData() {
  queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== QUERY_KEYS.SHARED[0] });
  queryClient.getMutationCache().clear();
  removeChats();
}
