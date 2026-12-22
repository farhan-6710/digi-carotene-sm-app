import { useBackfillModal } from "@/hooks/growth/shared/useBackfillModal";
import { isAbortError } from "@/utils/growth/shared/backfillProgress";
import { rerunAdBackfillForAccount } from "@/services/growth/adBackfillService";
import { triggerGoogleAdAccountBackfill } from "@/services/growth/googleAdBackfillService";
import { rerunInstagramBackfillForOrganicAccount } from "@/services/growth/instagramBackfillService";
import { showToast } from "@/utils/shared/showToast";

export function useAccountRefetch() {
  const { open, setOpen, percent, label, begin: beginModal, cancel, progressOptions } =
    useBackfillModal();

  async function finishSuccess() {
    setOpen(false);
    showToast("success", "Account data refreshed.");
    window.location.reload();
  }

  async function finishError(error) {
    setOpen(false);
    if (isAbortError(error)) {
      showToast("info", "Refetch cancelled. Older numbers are still on screen.");
      return;
    }
    const message =
      error instanceof Error ? error.message : "Could not refresh this account.";
    showToast("error", message);
  }

  async function refetchOrganic(account) {
    if (account.platform !== "instagram") {
      showToast(
        "info",
        "Refetch for Facebook Pages is not available yet. Use Manage Accounts to reconnect.",
      );
      return;
    }

    beginModal();
    try {
      await rerunInstagramBackfillForOrganicAccount(account.id, progressOptions());
      await finishSuccess();
    } catch (error) {
      await finishError(error);
    }
  }

  async function refetchAd(account) {
    beginModal();
    try {
      if (account.platform === "google_ads") {
        await triggerGoogleAdAccountBackfill(account.id, undefined, progressOptions());
        await finishSuccess();
        return;
      }

      await rerunAdBackfillForAccount(account.id, account.ad_account_id, progressOptions());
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
