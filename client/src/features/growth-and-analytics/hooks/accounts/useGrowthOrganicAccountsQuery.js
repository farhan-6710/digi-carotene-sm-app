import { useCallback } from "react";

import { useGrowthAccountsUpdated } from "@/features/growth-and-analytics/hooks/shared/useGrowthAccountsUpdated";
import {
  fetchOrganicAccounts,
  fetchOrganicAccountsByClientId,
} from "@/services/growth/growthAccountsService";
import { fetchInstagramProfiles } from "@/services/growth/instagramProfilesService";
import { useFetch } from "@/shared/hooks/useFetch";

const NO_ACCOUNTS = [];
const NO_PROFILES = [];

/** Organic accounts (all, or one client's) plus Instagram profiles; reloads on "accounts updated". */
export function useGrowthOrganicAccountsQuery(clientId) {
  const loadAccounts = useCallback(() => {
    if (clientId) {
      return fetchOrganicAccountsByClientId(clientId);
    }
    return fetchOrganicAccounts();
  }, [clientId]);

  const {
    data: accounts,
    isLoading: isAccountsLoading,
    error: accountsError,
    reload: reloadAccounts,
  } = useFetch(loadAccounts, NO_ACCOUNTS);

  const loadProfiles = useCallback(() => fetchInstagramProfiles(), []);
  const {
    data: profiles,
    isLoading: isProfilesLoading,
    error: profilesError,
    reload: reloadProfiles,
  } = useFetch(loadProfiles, NO_PROFILES);

  useGrowthAccountsUpdated(async () => {
    await reloadAccounts();
    await reloadProfiles();
  });

  return {
    accounts,
    profiles,
    isLoading: isAccountsLoading || isProfilesLoading,
    error: accountsError ?? profilesError ?? null,
  };
}
