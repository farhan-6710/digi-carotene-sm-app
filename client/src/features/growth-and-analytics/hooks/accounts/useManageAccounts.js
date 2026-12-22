import { useCallback } from "react";

import { useAdAccountDialog } from "@/features/growth-and-analytics/hooks/accounts/useAdAccountDialog";
import { useOrganicAccountDialog } from "@/features/growth-and-analytics/hooks/accounts/useOrganicAccountDialog";
import { useBackfillModal } from "@/features/growth-and-analytics/hooks/shared/useBackfillModal";
import { fetchAdAccounts, fetchOrganicAccounts } from "@/services/growth/growthAccountsService";
import { useFetch } from "@/shared/hooks/useFetch";

const NO_ORGANIC = [];
const NO_ADS = [];

export function useManageAccounts() {
  const loadOrganic = useCallback(() => fetchOrganicAccounts(), []);
  const loadAds = useCallback(() => fetchAdAccounts(), []);

  const {
    data: organic,
    isLoading: isOrganicLoading,
    error: organicError,
    reload: reloadOrganic,
  } = useFetch(loadOrganic, NO_ORGANIC);
  const {
    data: ads,
    isLoading: isAdsLoading,
    error: adsError,
    reload: reloadAds,
  } = useFetch(loadAds, NO_ADS);

  const backfill = useBackfillModal();
  const organicAccount = useOrganicAccountDialog(backfill, reloadOrganic);
  const adAccount = useAdAccountDialog(backfill, reloadAds);

  return {
    organic,
    ads,
    isOrganicLoading,
    isAdsLoading,
    organicError,
    adsError,
    organicDialog: organicAccount.dialog,
    adDialog: adAccount.dialog,
    openOrganicCreate: organicAccount.openOrganicCreate,
    openOrganicEdit: organicAccount.openOrganicEdit,
    openAdCreate: adAccount.openAdCreate,
    openAdEdit: adAccount.openAdEdit,
    backfillModal: {
      open: backfill.open,
      percent: backfill.percent,
      label: backfill.label,
      onCancel: backfill.cancel,
      footnote: backfill.footnote,
      title: "Connecting account data",
      description:
        "Pulling the last 90 days and saving this account. This can take a few minutes — please keep this tab open.",
      cancelLabel: "Cancel sync",
    },
  };
}
