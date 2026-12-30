import { useQuery } from "@tanstack/react-query";

import { GROWTH_AD_ACCOUNT_PARAM } from "@/constants/results/shared/accountUrlParams";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePermission } from "@/hooks/shared/usePermission";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { fetchAdAccounts } from "@/services/results/connectedAccountsService";

const NO_ACCOUNTS = [];

// The ad accounts and the chosen one. The choice is in the address, as ?adAccount=
export function useSelectedAdAccount() {
  const auth = useAuth();
  const clientId = auth.isClient ? auth.clientId : null;
  const canSeeResults = usePermission().can("results.read") || auth.isClient;
  const [accountParam, setAccountId] = useUrlParam(GROWTH_AD_ACCOUNT_PARAM, "");

  // Fetch the ad accounts: all of them for the team, or those of the signed-in client.
  // Many components use this hook, so the loaded list stays fresh until something changes it
  const query = useQuery({
    queryKey: QUERY_KEYS.AD_ACCOUNTS(clientId),
    queryFn: () => fetchAdAccounts(clientId),
    enabled: canSeeResults,
    staleTime: Infinity,
  });
  const accounts = query.data ?? NO_ACCOUNTS;

  // An unknown account in the address falls back to the first one
  const activeAccount = accounts.find((account) => account.id === accountParam) ?? accounts[0];

  return {
    accounts,
    accountId: activeAccount?.id ?? "",
    setAccountId,
    activeAccount,
    isLoading: query.isPending,
    error: query.error?.message ?? null,
    retry: () => void query.refetch(),
    hasAccounts: accounts.length > 0,
  };
}
