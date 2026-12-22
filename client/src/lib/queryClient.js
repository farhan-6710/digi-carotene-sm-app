import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";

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
