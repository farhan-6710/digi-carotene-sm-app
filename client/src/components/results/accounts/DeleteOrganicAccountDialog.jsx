import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { deleteOrganicAccount } from "@/services/results/connectedAccountsService";
import { refreshResults } from "@/utils/results/refreshResults";
import { showToast } from "@/utils/shared/showToast";

// Asks before removing an Instagram or Facebook account
export function DeleteOrganicAccountDialog({ account, open, onOpenChange }) {
  const queryClient = useQueryClient();

  // Remove the account and its stored numbers, then refresh every page that shows it
  const deleteMutation = useMutation({
    mutationFn: () => deleteOrganicAccount(account.id),
    onSuccess: () => {
      showToast("success", "Account removed.");
      refreshResults(queryClient);
    },
    onError: (error) => showToast("error", error.message),
    onSettled: () => onOpenChange(false),
  });

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Remove ${account.account_name}?`}
      description="This removes the account and its numbers from the results. You can connect it again later."
      confirmLabel="Remove account"
      confirmVariant="destructive"
      loading={deleteMutation.isPending}
      onConfirm={() => deleteMutation.mutate()}
    />
  );
}
