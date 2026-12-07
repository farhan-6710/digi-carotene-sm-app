import { useCallback, useState } from "react";

import { emptyAdForm } from "@/features/growth-and-analytics/constants/accounts/accountsData";
import { notifyGrowthAccountsUpdated } from "@/features/growth-and-analytics/constants/shared/growthAccountsEvents";
import type { BackfillModalControls } from "@/features/growth-and-analytics/types/accountHooks";
import type { AdAccount, AdAccountForm } from "@/features/growth-and-analytics/types/accounts";
import {
  adSaveRefreshesCreds,
  toAdAccountForm,
} from "@/features/growth-and-analytics/utils/accounts/accountFormUtils";
import { showAccountSaveError } from "@/features/growth-and-analytics/utils/accounts/accountSaveFeedback";
import { saveAdAccount } from "@/services/growth/growthAccountSaveService";
import { deleteAdAccount } from "@/services/growth/adAccountUpdateService";
import { errorMessage } from "@/shared/utils/errorMessage";
import { showToast } from "@/shared/utils/showToast";

/** Ad account add / edit / remove dialog; connecting or new credentials run the backfill modal. */
export function useAdAccountDialog(backfill: BackfillModalControls, reloadAds: () => Promise<void>) {
  const { begin, setOpen: setBackfillOpen, progressOptions } = backfill;
  const [isAdOpen, setIsAdOpen] = useState(false);
  const [adEditId, setAdEditId] = useState<string | null>(null);
  const [adForm, setAdForm] = useState<AdAccountForm>(emptyAdForm);
  const [isAdSaving, setIsAdSaving] = useState(false);

  const openAdCreate = useCallback(() => {
    setAdForm(emptyAdForm);
    setAdEditId(null);
    setIsAdOpen(true);
  }, []);

  const openAdEdit = useCallback((account: AdAccount) => {
    setAdForm(toAdAccountForm(account));
    setAdEditId(account.id);
    setIsAdOpen(true);
  }, []);

  const changeAdField = useCallback(
    <Field extends keyof AdAccountForm>(field: Field, value: AdAccountForm[Field]) => {
      setAdForm((prev) => ({ ...prev, [field]: value }));
    },
    [],
  );

  const saveAd = useCallback(async () => {
    const refreshingCreds = adSaveRefreshesCreds(adForm);
    const willBackfill = !adEditId || refreshingCreds;

    setIsAdSaving(true);
    try {
      if (willBackfill) {
        setIsAdOpen(false);
        begin();
      }

      const message = await saveAdAccount(
        adForm,
        adEditId,
        refreshingCreds,
        willBackfill ? progressOptions() : undefined,
      );
      showToast("success", message);

      setBackfillOpen(false);
      setIsAdOpen(false);
      await reloadAds();
      notifyGrowthAccountsUpdated();
    } catch (error) {
      setBackfillOpen(false);
      if (showAccountSaveError(error, "Failed to save ad account.")) {
        await reloadAds();
        notifyGrowthAccountsUpdated();
      }
    } finally {
      setIsAdSaving(false);
    }
  }, [adEditId, adForm, reloadAds, progressOptions, begin, setBackfillOpen]);

  const deleteAd = useCallback(async () => {
    if (!adEditId) return;
    setIsAdSaving(true);
    try {
      await deleteAdAccount(adEditId);
      showToast("success", "Ad account removed.");
      setIsAdOpen(false);
      await reloadAds();
      notifyGrowthAccountsUpdated();
    } catch (error) {
      showToast("error", errorMessage(error, "Failed to remove ad account."));
    } finally {
      setIsAdSaving(false);
    }
  }, [adEditId, reloadAds]);

  return {
    openAdCreate,
    openAdEdit,
    dialog: {
      open: isAdOpen,
      onOpenChange: setIsAdOpen,
      isEditing: adEditId !== null,
      isSaving: isAdSaving || backfill.open,
      values: adForm,
      onFieldChange: changeAdField,
      onSave: saveAd,
      onDelete: adEditId ? deleteAd : undefined,
    },
  };
}
