import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { AdAccountFields } from "@/components/growth/accounts/AdAccountFields";
import { ConnectProgressModal } from "@/components/growth/accounts/ConnectProgressModal";
import { FormSheet } from "@/components/shared/FormSheet";
import { emptyAdForm } from "@/constants/growth/accounts/accounts";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useSyncProgress } from "@/hooks/growth/shared/useSyncProgress";
import { updateAdAccount } from "@/services/growth/growthAccountsService";
import { connectAdAccount } from "@/services/growth/growthSyncService";
import { canSaveAdAccount, toAdAccountForm } from "@/utils/growth/accounts/accountFormUtils";
import { isAccountInList } from "@/utils/growth/accounts/accountRows";
import { showConnectError } from "@/utils/growth/accounts/showConnectError";
import { refreshGrowth } from "@/utils/growth/refreshGrowth";
import { showToast } from "@/utils/shared/showToast";

// Connects a Meta or Google ad account (account: null), or changes a saved one
export function AdAccountFormSheet({ account, onClose }) {
  const queryClient = useQueryClient();
  const progress = useSyncProgress();
  const [savedForm] = useState(() => (account ? toAdAccountForm(account) : emptyAdForm));
  const [form, setForm] = useState(savedForm);
  const changeField = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  // Save the changes. This only changes our own record, "Update numbers" loads the numbers
  const updateMutation = useMutation({
    mutationFn: () => updateAdAccount(account.id, form),
    onSuccess: () => {
      showToast("success", "Ad account saved.");
      refreshGrowth(queryClient);
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });

  // Connect the account and load its last 90 days, behind a progress window
  const connectMutation = useMutation({
    mutationFn: () => connectAdAccount(form, progress.start()),
    onSuccess: () => {
      showToast("success", "Ad account connected.");
      refreshGrowth(queryClient);
      onClose();
    },
    onError: async (error) => {
      showConnectError(error);
      // The account can be saved although its numbers failed. Then it is in the list, else the form comes back
      await refreshGrowth(queryClient);
      if (isAccountInList(queryClient.getQueryData(QUERY_KEYS.AD_ACCOUNTS()) ?? [], form.ad_account_id)) onClose();
    },
    onSettled: progress.close,
  });

  if (progress.modalProps.open) return <ConnectProgressModal modalProps={progress.modalProps} />;

  const isSaving = updateMutation.isPending || connectMutation.isPending;
  return (
    <FormSheet
      title={account ? "Edit ad account" : "Connect ad account"}
      description={account ? undefined : "Add a Meta or Google ad account to see its results in Ads."}
      hasUnsavedChanges={JSON.stringify(form) !== JSON.stringify(savedForm)}
      isSaving={isSaving}
      canSave={canSaveAdAccount(form)}
      saveLabel={account ? "Save ad account" : "Connect ad account"}
      onSave={() => (account ? updateMutation.mutate() : connectMutation.mutate())}
      onClose={onClose}
    >
      <AdAccountFields values={form} isEditing={Boolean(account)} disabled={isSaving} onFieldChange={changeField} />
    </FormSheet>
  );
}
