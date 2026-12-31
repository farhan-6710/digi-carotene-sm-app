import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { AdAccountFields } from "@/components/results/accounts/AdAccountFields";
import { ConnectProgressDialog } from "@/components/results/accounts/ConnectProgressDialog";
import { FormSheet } from "@/components/shared/FormSheet";
import { emptyAdForm } from "@/constants/results/accounts/accounts";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useSyncProgress } from "@/hooks/results/shared/useSyncProgress";
import { updateAdAccount } from "@/services/results/connectedAccountsService";
import { connectAdAccount } from "@/services/results/updateNumbersService";
import { canSaveAdAccount, toAdAccountForm } from "@/utils/results/accounts/accountForm";
import { isAccountInList } from "@/utils/results/accounts/accountRows";
import { showConnectError } from "@/utils/results/accounts/showConnectError";
import { refreshResults } from "@/utils/results/refreshResults";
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
      refreshResults(queryClient);
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });

  // Connect the account and load its last 90 days, behind a progress window
  const connectMutation = useMutation({
    mutationFn: () => connectAdAccount(form, progress.start()),
    onSuccess: () => {
      showToast("success", "Ad account connected.");
      refreshResults(queryClient);
      onClose();
    },
    onError: async (error) => {
      showConnectError(error);
      // The account can be saved although its numbers failed. Then it is in the list, else the form comes back
      await refreshResults(queryClient);
      if (isAccountInList(queryClient.getQueryData(QUERY_KEYS.AD_ACCOUNTS()) ?? [], form.ad_account_id)) onClose();
    },
    onSettled: progress.close,
  });

  if (progress.dialogProps.open) return <ConnectProgressDialog dialogProps={progress.dialogProps} />;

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
