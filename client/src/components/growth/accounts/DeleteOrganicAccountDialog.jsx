import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { deleteOrganicAccount } from "@/services/growth/growthAccountsService";
import { refreshGrowth } from "@/utils/growth/refreshGrowth";
import { showToast } from "@/utils/shared/showToast";

// Asks before removing an Instagram or Facebook account
export function DeleteOrganicAccountDialog({ account, open, onOpenChange, onDeleted }) {
  const queryClient = useQueryClient();

  // Remove the account and its stored numbers, then refresh every page that shows it
  const deleteMutation = useMutation({
    mutationFn: () => deleteOrganicAccount(account.id),
    onSuccess: () => {
      showToast("success", "Organic account removed.");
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
      title="Remove organic account?"
      description="This removes the account and its stored metrics from the dashboards."
      confirmLabel="Remove account"
      confirmVariant="destructive"
      loading={deleteMutation.isPending}
      onConfirm={() => deleteMutation.mutate()}
    />
  );
}
