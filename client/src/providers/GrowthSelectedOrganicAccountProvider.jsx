import { useCallback, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";

import { GROWTH_ORGANIC_ACCOUNT_PARAM } from "@/constants/growth/shared/growthUrlParams";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { GrowthSelectedOrganicAccountContext } from "@/providers/growthSelectedOrganicAccountContext";
import { fetchOrganicAccounts } from "@/services/growth/growthAccountsService";
import { fetchInstagramProfiles } from "@/services/growth/instagramService";
import { resolveOrganicAccount, writeStoredOrganicAccountId } from "@/utils/growth/accounts/organicAccountSelection";

const NO_ACCOUNTS = [];

// Gives the Growth pages the Instagram and Facebook accounts and the chosen one.
// The choice is in the address, as ?account=, and in the browser session.
// isEnabled: false loads nothing, for a role that opens none of these pages
export function GrowthSelectedOrganicAccountProvider({ children, clientId = null, isEnabled = true }) {
  const [accountParam, setAccountParam] = useUrlParam(GROWTH_ORGANIC_ACCOUNT_PARAM, "");

  // Fetch the accounts using the Growth API: all of them, or those of one client
  const accountsQuery = useQuery({
    queryKey: QUERY_KEYS.ORGANIC_ACCOUNTS(clientId),
    queryFn: () => fetchOrganicAccounts(clientId),
    enabled: isEnabled,
  });
  const accounts = accountsQuery.data ?? NO_ACCOUNTS;

  // Fetch the Instagram profiles behind the accounts. They hold the posts and the followers
  const profilesQuery = useQuery({
    queryKey: QUERY_KEYS.INSTAGRAM_PROFILES,
    queryFn: fetchInstagramProfiles,
    enabled: isEnabled,
  });

  const activeAccount = resolveOrganicAccount(accounts, accountParam);
  const activeAccountId = activeAccount?.id ?? "";

  // Remember the account, because the sidebar links have no ?account=
  useEffect(() => {
    if (activeAccountId) writeStoredOrganicAccountId(activeAccountId);
  }, [activeAccountId]);

  const setAccountId = useCallback(
    (id) => {
      writeStoredOrganicAccountId(id || null);
      setAccountParam(id);
    },
    [setAccountParam],
  );

  const failed = [accountsQuery, profilesQuery].filter((query) => query.isError);
  // True when there is nothing to show. Only an Instagram account needs its profile
  const isLoadingError =
    accountsQuery.isLoadingError || (activeAccount?.platform === "instagram" && profilesQuery.isLoadingError);

  const value = {
    accounts,
    accountId: activeAccountId,
    setAccountId,
    activeAccount,
    activeInstagramProfile: profilesQuery.data?.find((profile) => profile.organic_account_id === activeAccountId),
    isLoading: accountsQuery.isPending || profilesQuery.isPending,
    error: failed[0]?.error.message ?? null,
    isLoadingError,
    retry: () => failed.forEach((query) => void query.refetch()),
    hasAccounts: accounts.length > 0,
  };

  return <GrowthSelectedOrganicAccountContext.Provider value={value}>{children}</GrowthSelectedOrganicAccountContext.Provider>;
}
