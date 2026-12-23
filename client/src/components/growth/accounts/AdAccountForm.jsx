import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { SAVE_FORM } from "@/constants/shared/mutationKeys";
import { AccountDialogFooter } from "@/components/growth/accounts/AccountDialogFooter";
import { AdAccountFields } from "@/components/growth/accounts/AdAccountFields";
import { DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { emptyAdForm } from "@/constants/growth/accounts/accounts";
import { BRAND } from "@/constants/shared/brand";
import { updateAdAccount } from "@/services/growth/growthAccountsService";
import { canSaveAdAccount, toAdAccountForm } from "@/utils/growth/accounts/accountFormUtils";
import { refreshGrowth } from "@/utils/growth/refreshGrowth";
import { showToast } from "@/utils/shared/showToast";

// The fields and buttons inside AdAccountFormDialog. account: null connects a new one
export function AdAccountForm({ account, onConnect, onClose, onRemove }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(() => (account ? toAdAccountForm(account) : emptyAdForm));
  const changeField = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  // Save the changes. This only changes our own record, Refetch loads the numbers
  const updateMutation = useMutation({
    mutationKey: SAVE_FORM,
    mutationFn: () => updateAdAccount(account.id, form),
    onSuccess: () => {
      showToast("success", "Ad account updated.");
      refreshGrowth(queryClient);
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });

  return (
    <>
      <DialogHeader className="shrink-0">
        <DialogTitle>{account ? "Edit Ad Account" : "Connect Ad Account"}</DialogTitle>
        <DialogDescription>
          {form.platform === "google_ads"
            ? `Link a Google Ads customer account under ${BRAND.name}’s manager account.`
            : "Link a Meta ad account to pull paid campaign performance."}
        </DialogDescription>
      </DialogHeader>

      <AdAccountFields values={form} isEditing={Boolean(account)} onFieldChange={changeField} />

      <AccountDialogFooter
        isEditing={Boolean(account)}
        isSaving={updateMutation.isPending}
        canSave={canSaveAdAccount(form)}
        onRemove={onRemove}
        onSave={() => (account ? updateMutation.mutate() : onConnect(form))}
      />
    </>
  );
}
