import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { SAVE_FORM } from "@/constants/shared/mutationKeys";
import { AccountDialogFooter } from "@/components/growth/accounts/AccountDialogFooter";
import { OrganicAccountFields } from "@/components/growth/accounts/OrganicAccountFields";
import { DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { emptyOrganicForm } from "@/constants/growth/accounts/accounts";
import { updateOrganicAccount } from "@/services/growth/growthAccountsService";
import { canSaveOrganicAccount, toOrganicAccountForm } from "@/utils/growth/accounts/accountFormUtils";
import { refreshGrowth } from "@/utils/growth/refreshGrowth";
import { showToast } from "@/utils/shared/showToast";

// The fields and buttons inside OrganicAccountFormDialog. account: null connects a new one
export function OrganicAccountForm({ account, isConnecting, onConnect, onClose, onRemove }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(() => (account ? toOrganicAccountForm(account) : emptyOrganicForm));
  const changeField = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  // Save the changes. This only changes our own record, Refetch loads the numbers
  const updateMutation = useMutation({
    mutationKey: SAVE_FORM,
    mutationFn: () => updateOrganicAccount(account.id, form),
    onSuccess: () => {
      showToast("success", "Organic account updated.");
      refreshGrowth(queryClient);
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });

  return (
    <>
      <DialogHeader className="shrink-0">
        <DialogTitle>{account ? "Edit Organic Account" : "Connect Organic Account"}</DialogTitle>
        <DialogDescription>
          Link an Instagram or Facebook account to pull organic insights from Meta.
        </DialogDescription>
      </DialogHeader>

      <OrganicAccountFields values={form} onFieldChange={changeField} />

      <AccountDialogFooter
        isEditing={Boolean(account)}
        isSaving={updateMutation.isPending || isConnecting}
        canSave={canSaveOrganicAccount(form)}
        onRemove={onRemove}
        onSave={() => (account ? updateMutation.mutate() : onConnect(form))}
      />
    </>
  );
}
