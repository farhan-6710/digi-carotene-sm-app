import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ConnectProgressDialog } from "@/components/results/accounts/ConnectProgressDialog";
import { OrganicAccountFields } from "@/components/results/accounts/OrganicAccountFields";
import { FormSheet } from "@/components/shared/FormSheet";
import { emptyOrganicForm, FOLLOWER_DAYS_NOTE } from "@/constants/results/accounts/accounts";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useSyncProgress } from "@/hooks/results/shared/useSyncProgress";
import { updateOrganicAccount } from "@/services/results/connectedAccountsService";
import { connectOrganicAccount } from "@/services/results/updateNumbersService";
import { canSaveOrganicAccount, loadsNumbersOnConnect, toOrganicAccountForm } from "@/utils/results/accounts/accountForm";
import { isAccountInList } from "@/utils/results/accounts/accountRows";
import { showConnectError } from "@/utils/results/accounts/showConnectError";
import { refreshResults } from "@/utils/results/refreshResults";
import { showToast } from "@/utils/shared/showToast";

// A Facebook Page is connected at once, so it needs no progress window and no cancelling
const NO_PROGRESS = { signal: new AbortController().signal, onStep: () => {} };

// Connects an Instagram account or Facebook Page (account: null), or changes a saved one
export function OrganicAccountFormSheet({ account, clientName, onClose }) {
  const queryClient = useQueryClient();
  const progress = useSyncProgress();
  const [savedForm] = useState(() => (account ? toOrganicAccountForm(account) : emptyOrganicForm));
  const [form, setForm] = useState(savedForm);
  const changeField = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  // Save the changes. This only changes our own record, "Update numbers" loads the numbers
  const updateMutation = useMutation({
    mutationFn: () => updateOrganicAccount(account.id, form),
    onSuccess: () => {
      showToast("success", "Account saved.");
      refreshResults(queryClient);
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });

  // Connect the account. Instagram also loads its last 90 days, behind a progress window
  const connectMutation = useMutation({
    mutationFn: () => connectOrganicAccount(form, loadsNumbersOnConnect(form) ? progress.start() : NO_PROGRESS),
    onSuccess: () => {
      showToast("success", "Account connected.");
      refreshResults(queryClient);
      onClose();
    },
    onError: async (error) => {
      showConnectError(error);
      // The account can be saved although its numbers failed. Then it is in the list, else the form comes back
      await refreshResults(queryClient);
      if (isAccountInList(queryClient.getQueryData(QUERY_KEYS.ORGANIC_ACCOUNTS()) ?? [], form.account_id)) onClose();
    },
    onSettled: progress.close,
  });

  if (progress.dialogProps.open) {
    return <ConnectProgressDialog dialogProps={progress.dialogProps} footnote={FOLLOWER_DAYS_NOTE} />;
  }

  const isSaving = updateMutation.isPending || connectMutation.isPending;
  return (
    <FormSheet
      title={account ? "Edit account" : "Connect account"}
      description={account ? undefined : "Add an Instagram account or a Facebook Page to see its results in Social media."}
      hasUnsavedChanges={JSON.stringify(form) !== JSON.stringify(savedForm)}
      isSaving={isSaving}
      canSave={canSaveOrganicAccount(form)}
      saveLabel={account ? "Save account" : "Connect account"}
      onSave={() => (account ? updateMutation.mutate() : connectMutation.mutate())}
      onClose={onClose}
    >
      <OrganicAccountFields values={form} clientName={clientName} disabled={isSaving} onFieldChange={changeField} />
    </FormSheet>
  );
}
