import { useQuery } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useGrowthSelectedAdAccount } from "@/hooks/growth/shared/useGrowthSelectedAdAccount";
import { fetchAdBreakdown } from "@/services/growth/liveNumbersService";

// The numbers of a campaign, ad set or ad by age, gender or placement, once one is chosen. Only Meta has them.
// `level` is "campaign", "adset" or "ad"
export function useAdBreakdown(level, itemId, range, breakdowns) {
  const { activeAccount, accountId } = useGrowthSelectedAdAccount();
  const chosen = [...breakdowns].sort().join(",");

  const query = useQuery({
    queryKey: QUERY_KEYS.AD_BREAKDOWN(accountId, level, itemId, chosen, range.from, range.to),
    queryFn: () => fetchAdBreakdown(accountId, level, itemId, chosen, range),
    enabled: Boolean(accountId && chosen) && activeAccount?.platform === "meta_ads",
  });

  return {
    rows: query.data?.rows ?? [],
    isLoading: query.isLoading,
    isLoadingError: query.isLoadingError,
    error: query.error?.message,
    retry: () => void query.refetch(),
  };
}
