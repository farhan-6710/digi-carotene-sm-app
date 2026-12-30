import { useCallback, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";

import { GROWTH_ORGANIC_ACCOUNT_PARAM } from "@/constants/results/shared/accountUrlParams";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePermission } from "@/hooks/shared/usePermission";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { fetchOrganicAccounts } from "@/services/results/connectedAccountsService";
import { fetchInstagramProfiles } from "@/services/results/instagramService";
import { findSelectedAccount, rememberAccount } from "@/utils/results/accounts/selectedSocialAccount";

const NO_ACCOUNTS = [];

// The Instagram and Facebook accounts and the chosen one. The choice is in the address, as ?account=,
// and in the browser session
export function useSelectedSocialAccount() {
  const auth = useAuth();
  const clientId = auth.isClient ? auth.clientId : null;
  const canSeeResults = usePermission().can("results.read") || auth.isClient;
  const [accountParam, setAccountParam] = useUrlParam(GROWTH_ORGANIC_ACCOUNT_PARAM, "");

  // Fetch the accounts: all of them for the team, or those of the signed-in client.
  // Several components use this hook, so the loaded lists stay fresh until something changes them
  const accountsQuery = useQuery({
    queryKey: QUERY_KEYS.ORGANIC_ACCOUNTS(clientId),
    queryFn: () => fetchOrganicAccounts(clientId),
    enabled: canSeeResults,
    staleTime: Infinity,
  });
  const accounts = accountsQuery.data ?? NO_ACCOUNTS;

  // Fetch the Instagram profiles behind the accounts. They hold the posts and the followers
  const profilesQuery = useQuery({
    queryKey: QUERY_KEYS.INSTAGRAM_PROFILES,
    queryFn: fetchInstagramProfiles,
    enabled: canSeeResults,
    staleTime: Infinity,
  });

  const activeAccount = findSelectedAccount(accounts, accountParam);
  const accountId = activeAccount?.id ?? "";

  // Remember the account, because the sidebar links have no ?account=
  useEffect(() => {
    if (accountId) rememberAccount(accountId);
  }, [accountId]);

  const setAccountId = useCallback(
    (id) => {
      rememberAccount(id);
      setAccountParam(id);
    },
    [setAccountParam],
  );

  const failed = [accountsQuery, profilesQuery].filter((query) => query.isError);

  return {
    accounts,
    accountId,
    setAccountId,
    activeAccount,
    activeInstagramProfile: profilesQuery.data?.find((profile) => profile.organic_account_id === accountId),
    isLoading: accountsQuery.isPending || profilesQuery.isPending,
    error: failed[0]?.error.message ?? null,
    // True when there is nothing to show. Only an Instagram account needs its profile
    isLoadingError:
      accountsQuery.isLoadingError || (activeAccount?.platform === "instagram" && profilesQuery.isLoadingError),
    retry: () => failed.forEach((query) => void query.refetch()),
    hasAccounts: accounts.length > 0,
  };
}
