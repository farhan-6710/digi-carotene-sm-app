import { useQuery } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchAdAccounts, fetchOrganicAccounts } from "@/services/results/connectedAccountsService";

// The connected accounts of one client. They decide which links to results that client has
export function useGrowthAccountsByClientId(clientId) {
  const organic = useQuery({
    queryKey: QUERY_KEYS.ORGANIC_ACCOUNTS(clientId),
    queryFn: () => fetchOrganicAccounts(clientId),
    enabled: Boolean(clientId),
  });
  const ads = useQuery({
    queryKey: QUERY_KEYS.AD_ACCOUNTS(clientId),
    queryFn: () => fetchAdAccounts(clientId),
    enabled: Boolean(clientId),
  });
  const failed = [organic, ads].filter((query) => query.isLoadingError);

  return {
    organic: organic.data ?? [],
    ads: ads.data ?? [],
    hasOrganic: Boolean(organic.data?.length),
    hasAds: Boolean(ads.data?.length),
    isLoading: organic.isLoading || ads.isLoading,
    error: failed[0]?.error.message ?? null,
    retry: () => failed.forEach((query) => void query.refetch()),
  };
}
