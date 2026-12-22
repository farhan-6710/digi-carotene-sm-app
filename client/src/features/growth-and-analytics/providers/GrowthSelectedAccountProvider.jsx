import { useCallback, useEffect, useMemo } from "react";

import { GROWTH_ORGANIC_ACCOUNT_PARAM } from "@/features/growth-and-analytics/constants/shared/growthUrlParams";
import { useGrowthOrganicAccountsQuery } from "@/features/growth-and-analytics/hooks/accounts/useGrowthOrganicAccountsQuery";
import {
  GrowthSelectedAccountContext,
} from "@/features/growth-and-analytics/providers/growthSelectedAccountContext";
import {
  resolveOrganicAccount,
  writeStoredOrganicAccountId,
} from "@/features/growth-and-analytics/utils/accounts/organicAccountSelection";
import { useUrlParam } from "@/shared/hooks/useUrlParam";

export function GrowthSelectedAccountProvider({
  children,
  clientId = null,
}) {
  const { accounts, profiles, isLoading, error } = useGrowthOrganicAccountsQuery(clientId);
  const [accountParam, setAccountParam] = useUrlParam(GROWTH_ORGANIC_ACCOUNT_PARAM, "");

  const activeAccount = useMemo(
    () => resolveOrganicAccount(accounts, accountParam),
    [accounts, accountParam],
  );

  // Keep storage in sync so Dashboard ↔ Content Performance keep the same account
  // even when sidebar links drop `?account=`.
  useEffect(() => {
    if (activeAccount?.id) {
      writeStoredOrganicAccountId(activeAccount.id);
    }
  }, [activeAccount?.id]);

  const activeInstagramProfile = useMemo(
    () =>
      activeAccount
        ? profiles.find(
            (profile) => profile.organicAccountId === activeAccount.id,
          )
        : undefined,
    [activeAccount, profiles],
  );

  const setAccountId = useCallback(
    (id) => {
      writeStoredOrganicAccountId(id || null);
      setAccountParam(id);
    },
    [setAccountParam],
  );

  const value = useMemo(
    () => ({
      accounts,
      accountId: activeAccount?.id ?? "",
      setAccountId,
      activeAccount,
      activeInstagramProfile,
      isLoading,
      error,
      hasAccounts: accounts.length > 0,
    }),
    [
      accounts,
      activeAccount,
      activeInstagramProfile,
      setAccountId,
      isLoading,
      error,
    ],
  );

  return (
    <GrowthSelectedAccountContext.Provider value={value}>
      {children}
    </GrowthSelectedAccountContext.Provider>
  );
}
