import { useIsMutating, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { SAVE_FORM } from "@/constants/shared/mutationKeys";
import { AdAccountForm } from "@/components/growth/accounts/AdAccountForm";
import { ConnectProgressModal } from "@/components/growth/accounts/ConnectProgressModal";
import { DeleteAdAccountDialog } from "@/components/growth/accounts/DeleteAdAccountDialog";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useSyncProgress } from "@/hooks/growth/shared/useSyncProgress";
import { connectAdAccount } from "@/services/growth/growthSyncService";
import { showConnectError } from "@/utils/growth/accounts/showConnectError";
import { refreshGrowth } from "@/utils/growth/refreshGrowth";
import { showToast } from "@/utils/shared/showToast";

// Connects, changes or removes an ad account. account: null connects a new one
export function AdAccountFormDialog({ account, open, onOpenChange }) {
  const queryClient = useQueryClient();
  const progress = useSyncProgress();
  const isSaving = useIsMutating({ mutationKey: SAVE_FORM }) > 0;
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const close = () => onOpenChange(false);

  // Connect the account and load its last 90 days, behind a progress window.
  // A cancelled or failed load can leave a saved account, so the lists load again in every case
  const connectMutation = useMutation({
    mutationFn: (form) => connectAdAccount(form, progress.start()),
    onMutate: close,
    onSuccess: () => showToast("success", "Ad account connected and data synced."),
    onError: showConnectError,
    onSettled: () => {
      progress.close();
      refreshGrowth(queryClient);
    },
  });

  return (
    <>
      <Dialog open={open} onOpenChange={(isOpen) => !isSaving && onOpenChange(isOpen)}>
        <DialogContent className="flex max-h-[85vh] max-w-lg! flex-col overflow-hidden">
          {/* key: another account starts with a fresh form */}
          <AdAccountForm
            key={account?.id ?? "new"}
            account={account}
            onConnect={connectMutation.mutate}
            onClose={close}
            onRemove={() => setIsDeleteOpen(true)}
          />
        </DialogContent>
      </Dialog>

      {account ? (
        <DeleteAdAccountDialog account={account} open={isDeleteOpen} onOpenChange={setIsDeleteOpen} onDeleted={close} />
      ) : null}
      <ConnectProgressModal modalProps={progress.modalProps} />
    </>
  );
}
