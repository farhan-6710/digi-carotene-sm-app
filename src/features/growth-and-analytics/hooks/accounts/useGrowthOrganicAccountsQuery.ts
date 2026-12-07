import { useCallback } from "react";

import { useGrowthAccountsUpdated } from "@/features/growth-and-analytics/hooks/shared/useGrowthAccountsUpdated";
import type { OrganicAccount } from "@/features/growth-and-analytics/types/accounts";
import type { InstagramProfile } from "@/features/growth-and-analytics/types/content";
import {
  fetchOrganicAccounts,
  fetchOrganicAccountsByClientId,
} from "@/services/growth/growthAccountsService";
import { fetchInstagramProfiles } from "@/services/growth/instagramProfilesService";
import { useFetch } from "@/shared/hooks/useFetch";

const NO_ACCOUNTS: OrganicAccount[] = [];
const NO_PROFILES: InstagramProfile[] = [];

/** Organic accounts (all, or one client's) plus Instagram profiles; reloads on "accounts updated". */
export function useGrowthOrganicAccountsQuery(clientId: string | null) {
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
