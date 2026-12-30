import { QUERY_KEYS } from "@/constants/shared/queryKeys";

// After an account was connected, changed or removed: load every account list, account choice and page
// with their numbers again. Done when what is on the screen is loaded again
export function refreshResults(queryClient) {
  return queryClient.invalidateQueries({ queryKey: QUERY_KEYS.RESULTS });
}
