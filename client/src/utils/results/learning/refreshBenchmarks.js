import { QUERY_KEYS } from "@/constants/shared/queryKeys";

// After a benchmark was saved or reviewed: load its learning tab, its history and the campaign list again
export function refreshBenchmarks(queryClient, adAccountId, level, itemId) {
  void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LEARNING(adAccountId, level, itemId) });
  void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.BENCHMARKS(adAccountId, level, itemId) });
  void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ACTIVE_BENCHMARKS(adAccountId) });
}
