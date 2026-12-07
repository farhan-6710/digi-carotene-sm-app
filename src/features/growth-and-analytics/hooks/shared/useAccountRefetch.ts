import { useBackfillModal } from "@/features/growth-and-analytics/hooks/shared/useBackfillModal";
import type { AdAccount, OrganicAccount } from "@/features/growth-and-analytics/types/accounts";
import { isAbortError } from "@/features/growth-and-analytics/utils/shared/backfillProgress";
import { rerunAdBackfillForAccount } from "@/services/growth/adBackfillService";
import { triggerGoogleAdAccountBackfill } from "@/services/growth/googleAdBackfillService";
import {
  fetchAdAccountAccessToken,
  fetchOrganicAccessToken,
} from "@/services/growth/growthAccountsService";
import { rerunInstagramBackfillForOrganicAccount } from "@/services/growth/instagramBackfillService";
import { showToast } from "@/shared/utils/showToast";

export function useAccountRefetch() {
  const { open, setOpen, percent, label, begin: beginModal, cancel, progressOptions } =
    useBackfillModal();

  async function finishSuccess() {
    setOpen(false);
    showToast("success", "Account data refreshed.");
    window.location.reload();
  }

  async function finishError(error: unknown) {
    setOpen(false);
    if (isAbortError(error)) {
      showToast("info", "Refetch cancelled. Older numbers are still on screen.");
      return;
    }
    const message =
      error instanceof Error ? error.message : "Could not refresh this account.";
    showToast("error", message);
  }

  async function refetchOrganic(account: OrganicAccount) {
    if (account.platform !== "instagram") {
      showToast(
        "info",
        "Refetch for Facebook Pages is not available yet. Use Manage Accounts to reconnect.",
      );
      return;
    }

    beginModal();
    try {
      const token = await fetchOrganicAccessToken(account.id);
      await rerunInstagramBackfillForOrganicAccount(account.id, token, progressOptions());
      await finishSuccess();
    } catch (error) {
      await finishError(error);
    }
  }

  async function refetchAd(account: AdAccount) {
    beginModal();
    try {
      if (account.platform === "google_ads") {
        await triggerGoogleAdAccountBackfill(account.id, undefined, progressOptions());
        await finishSuccess();
        return;
      }

      const token = await fetchAdAccountAccessToken(account.id);
      await rerunAdBackfillForAccount(account.id, account.adAccountId, token, progressOptions());
      await finishSuccess();
    } catch (error) {
      await finishError(error);
    }
  }

  return {
    refetchOrganic,
    refetchAd,
    cancel,
    modalProps: {
      open,
      percent,
      label,
      onCancel: cancel,
    },
  };
}
