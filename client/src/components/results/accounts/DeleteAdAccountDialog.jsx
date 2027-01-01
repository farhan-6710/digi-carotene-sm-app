import { useMutation, useQueryClient } from "@tanstack/react-query";

import { DeleteConfirmationModal } from "@/components/shared/DeleteConfirmationModal";
import { deleteAdAccount } from "@/services/results/connectedAccountsService";
import { refreshResults } from "@/utils/results/refreshResults";
import { showToast } from "@/utils/shared/showToast";

// Asks before removing an ad account
export function DeleteAdAccountDialog({ account, open, onOpenChange }) {
  const queryClient = useQueryClient();

  // Remove the account and its stored numbers, then refresh every page that shows it
  const deleteMutation = useMutation({
    mutationFn: () => deleteAdAccount(account.id),
    onSuccess: () => {
      showToast("success", "Ad account removed.");
      refreshResults(queryClient);
    },
    onError: (error) => showToast("error", error.message),
    onSettled: () => onOpenChange(false),
  });

  return (
    <DeleteConfirmationModal
      open={open}
      onOpenChange={onOpenChange}
      title={`Remove ${account.account_name}?`}
      description="This removes the ad account and its campaign numbers from the results. You can connect it again later."
      confirmLabel="Remove account"
      loading={deleteMutation.isPending}
      onConfirm={() => deleteMutation.mutate()}
    />
  );
}
