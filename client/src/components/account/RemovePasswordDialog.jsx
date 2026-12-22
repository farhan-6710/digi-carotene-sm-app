import { useMutation } from "@tanstack/react-query";

import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { saveUser } from "@/lib/session";
import { removePassword } from "@/services/account/accountService";
import { showToast } from "@/utils/shared/showToast";

// Asks before removing the password login
export function RemovePasswordDialog({ open, onOpenChange, onRemoved }) {
  // Remove the password. Google or another connected method still works
  const removeMutation = useMutation({
    mutationFn: removePassword,
    onSuccess: (user) => {
      showToast(
        "success",
        "Password login removed. You can still sign in with Google or your other connected method.",
      );
      saveUser(user);
      onRemoved();
    },
    onError: (error) => showToast("error", error.message),
    onSettled: () => onOpenChange(false),
  });

  return (
    <ConfirmationModal
      open={open}
      onOpenChange={onOpenChange}
      title="Remove password login?"
      description="You will no longer be able to sign in with email and password. Other connected methods still work."
      confirmLabel="Remove password"
      confirmVariant="destructive"
      loading={removeMutation.isPending}
      onConfirm={() => removeMutation.mutate()}
    />
  );
}
