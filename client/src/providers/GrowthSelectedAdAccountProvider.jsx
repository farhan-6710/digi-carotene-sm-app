import { useQuery } from "@tanstack/react-query";

import { GROWTH_AD_ACCOUNT_PARAM } from "@/constants/growth/shared/growthUrlParams";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { GrowthSelectedAdAccountContext } from "@/providers/growthSelectedAdAccountContext";
import { fetchAdAccounts } from "@/services/growth/growthAccountsService";

const NO_ACCOUNTS = [];

// Gives the Growth pages the ad accounts and the chosen one. The choice is in the address, as ?adAccount=.
// isEnabled: false loads nothing, for a role that opens none of these pages
export function GrowthSelectedAdAccountProvider({ children, clientId = null, isEnabled = true }) {
  const [accountParam, setAccountId] = useUrlParam(GROWTH_AD_ACCOUNT_PARAM, "");

  // Fetch the ad accounts using the Growth API: all of them, or those of one client
  const query = useQuery({
    queryKey: QUERY_KEYS.AD_ACCOUNTS(clientId),
    queryFn: () => fetchAdAccounts(clientId),
    enabled: isEnabled,
  });
  const accounts = query.data ?? NO_ACCOUNTS;

  // An unknown account in the address falls back to the first one
  const activeAccount = accounts.find((account) => account.id === accountParam) ?? accounts[0];

  const value = {
    accounts,
    accountId: activeAccount?.id ?? "",
    setAccountId,
    activeAccount,
    isLoading: query.isPending,
    error: query.error?.message ?? null,
    retry: () => void query.refetch(),
    hasAccounts: accounts.length > 0,
  };

  return <GrowthSelectedAdAccountContext.Provider value={value}>{children}</GrowthSelectedAdAccountContext.Provider>;
}
