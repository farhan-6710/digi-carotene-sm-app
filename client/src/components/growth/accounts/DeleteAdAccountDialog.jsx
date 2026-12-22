import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { deleteAdAccount } from "@/services/growth/growthAccountsService";
import { refreshGrowth } from "@/utils/growth/refreshGrowth";
import { showToast } from "@/utils/shared/showToast";

// Asks before removing an ad account
export function DeleteAdAccountDialog({ account, open, onOpenChange, onDeleted }) {
  const queryClient = useQueryClient();

  // Remove the account and its stored numbers, then refresh every page that shows it
  const deleteMutation = useMutation({
    mutationFn: () => deleteAdAccount(account.id),
    onSuccess: () => {
      showToast("success", "Ad account removed.");
      refreshGrowth(queryClient);
      onDeleted();
    },
    onError: (error) => showToast("error", error.message),
    onSettled: () => onOpenChange(false),
  });

  return (
    <ConfirmationModal
      open={open}
      onOpenChange={onOpenChange}
      title="Remove ad account?"
      description="This removes the ad account and its campaign metrics from the dashboards."
      confirmLabel="Remove account"
      confirmVariant="destructive"
      loading={deleteMutation.isPending}
      onConfirm={() => deleteMutation.mutate()}
    />
  );
}
