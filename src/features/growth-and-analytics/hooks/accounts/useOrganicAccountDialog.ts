import { useCallback, useState } from "react";

import { emptyOrganicForm } from "@/features/growth-and-analytics/constants/accounts/accountsData";
import { notifyGrowthAccountsUpdated } from "@/features/growth-and-analytics/constants/shared/growthAccountsEvents";
import type { BackfillModalControls } from "@/features/growth-and-analytics/types/accountHooks";
import type {
  OrganicAccount,
  OrganicAccountForm,
} from "@/features/growth-and-analytics/types/accounts";
import {
  organicSaveWillBackfill,
  toOrganicAccountForm,
} from "@/features/growth-and-analytics/utils/accounts/accountFormUtils";
import { showAccountSaveError } from "@/features/growth-and-analytics/utils/accounts/accountSaveFeedback";
import { saveOrganicAccount } from "@/services/growth/growthAccountSaveService";
import { deleteOrganicAccount } from "@/services/growth/organicAccountUpdateService";
import { errorMessage } from "@/shared/utils/errorMessage";
import { showToast } from "@/shared/utils/showToast";

/** Organic account add / edit / remove dialog; Instagram saves run the backfill modal. */
export function useOrganicAccountDialog(backfill: BackfillModalControls, reloadOrganic: () => Promise<void>) {
  const { begin, setOpen: setBackfillOpen, progressOptions } = backfill;
  const [isOrganicOpen, setIsOrganicOpen] = useState(false);
  const [organicEditId, setOrganicEditId] = useState<string | null>(null);
  const [organicForm, setOrganicForm] = useState<OrganicAccountForm>(emptyOrganicForm);
  const [isOrganicSaving, setIsOrganicSaving] = useState(false);

  const openOrganicCreate = useCallback(() => {
    setOrganicForm(emptyOrganicForm);
    setOrganicEditId(null);
    setIsOrganicOpen(true);
  }, []);

  const openOrganicEdit = useCallback((account: OrganicAccount) => {
    setOrganicForm(toOrganicAccountForm(account));
    setOrganicEditId(account.id);
    setIsOrganicOpen(true);
  }, []);

  const changeOrganicField = useCallback(
    <Field extends keyof OrganicAccountForm>(
      field: Field,
      value: OrganicAccountForm[Field],
    ) => {
      setOrganicForm((prev) => ({ ...prev, [field]: value }));
    },
    [],
  );

  const saveOrganic = useCallback(async () => {
    const willBackfill = organicSaveWillBackfill(organicForm, organicEditId);

    setIsOrganicSaving(true);
    try {
      if (willBackfill) {
        setIsOrganicOpen(false);
        begin(
          "Follower history covers about the last 30 days (Meta limit).",
        );
      }

      const message = await saveOrganicAccount(
        organicForm,
        organicEditId,
        willBackfill ? progressOptions() : undefined,
      );
      showToast("success", message);

      setBackfillOpen(false);
      setIsOrganicOpen(false);
      await reloadOrganic();
      notifyGrowthAccountsUpdated();
    } catch (error) {
      setBackfillOpen(false);
      if (showAccountSaveError(error, "Failed to save organic account.")) {
        await reloadOrganic();
        notifyGrowthAccountsUpdated();
      }
    } finally {
      setIsOrganicSaving(false);
    }
  }, [organicEditId, organicForm, reloadOrganic, progressOptions, begin, setBackfillOpen]);

  const deleteOrganic = useCallback(async () => {
    if (!organicEditId) return;
    setIsOrganicSaving(true);
    try {
      await deleteOrganicAccount(organicEditId);
      showToast("success", "Organic account removed.");
      setIsOrganicOpen(false);
      await reloadOrganic();
      notifyGrowthAccountsUpdated();
    } catch (error) {
      showToast("error", errorMessage(error, "Failed to remove organic account."));
    } finally {
      setIsOrganicSaving(false);
    }
  }, [organicEditId, reloadOrganic]);

  return {
    openOrganicCreate,
    openOrganicEdit,
    dialog: {
      open: isOrganicOpen,
      onOpenChange: setIsOrganicOpen,
      isEditing: organicEditId !== null,
      isSaving: isOrganicSaving || backfill.open,
      values: organicForm,
      onFieldChange: changeOrganicField,
      onSave: saveOrganic,
      onDelete: organicEditId ? deleteOrganic : undefined,
    },
  };
}
