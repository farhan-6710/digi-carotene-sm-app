import { useCallback, useMemo } from "react";

import { GROWTH_AD_ACCOUNT_PARAM } from "@/features/growth-and-analytics/constants/shared/growthUrlParams";
import { useGrowthAccountsUpdated } from "@/features/growth-and-analytics/hooks/shared/useGrowthAccountsUpdated";
import {
  GrowthSelectedAdAccountContext,
} from "@/features/growth-and-analytics/providers/growthSelectedAdAccountContext";
import {
  fetchAdAccounts,
  fetchAdAccountsByClientId,
} from "@/services/growth/growthAccountsService";
import { useFetch } from "@/shared/hooks/useFetch";
import { useUrlParam } from "@/shared/hooks/useUrlParam";

const NO_ACCOUNTS = [];

export function GrowthSelectedAdAccountProvider({
  children,
  clientId = null,
}) {
  const [accountParam, setAccountId] = useUrlParam(GROWTH_AD_ACCOUNT_PARAM, "");

  const loadAccounts = useCallback(() => {
    if (clientId) {
      return fetchAdAccountsByClientId(clientId);
    }
    return fetchAdAccounts();
  }, [clientId]);

  const {
    data: accounts,
    isLoading,
    error,
    reload,
  } = useFetch(loadAccounts, NO_ACCOUNTS);

  const activeAccount = useMemo(() => {
    if (accountParam) {
      const selected = accounts.find((account) => account.id === accountParam);
      if (selected) return selected;
    }
    return accounts[0];
  }, [accounts, accountParam]);

  useGrowthAccountsUpdated(reload);

  const value = useMemo(
    () => ({
      accounts,
      accountId: activeAccount?.id ?? "",
      setAccountId,
      activeAccount,
      isLoading,
      error: error ?? null,
      hasAccounts: accounts.length > 0,
    }),
    [accounts, activeAccount, setAccountId, isLoading, error],
  );

  return (
    <GrowthSelectedAdAccountContext.Provider value={value}>
      {children}
    </GrowthSelectedAdAccountContext.Provider>
  );
}
