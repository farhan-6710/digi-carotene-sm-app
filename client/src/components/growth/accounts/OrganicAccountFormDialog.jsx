import { useIsMutating, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { SAVE_FORM } from "@/constants/shared/mutationKeys";
import { ConnectProgressModal } from "@/components/growth/accounts/ConnectProgressModal";
import { DeleteOrganicAccountDialog } from "@/components/growth/accounts/DeleteOrganicAccountDialog";
import { OrganicAccountForm } from "@/components/growth/accounts/OrganicAccountForm";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useSyncProgress } from "@/hooks/growth/shared/useSyncProgress";
import { connectOrganicAccount } from "@/services/growth/growthSyncService";
import { loadsNumbersOnConnect } from "@/utils/growth/accounts/accountFormUtils";
import { showConnectError } from "@/utils/growth/accounts/showConnectError";
import { refreshGrowth } from "@/utils/growth/refreshGrowth";
import { showToast } from "@/utils/shared/showToast";

// A Facebook Page is connected at once, so it needs no progress window and no cancelling
const NO_PROGRESS = { signal: new AbortController().signal, onStep: () => {} };

// Connects, changes or removes an Instagram or Facebook account. account: null connects a new one
export function OrganicAccountFormDialog({ account, open, onOpenChange }) {
  const queryClient = useQueryClient();
  const progress = useSyncProgress();
  const isSaving = useIsMutating({ mutationKey: SAVE_FORM }) > 0;
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const close = () => onOpenChange(false);

  // Connect the account. Instagram also loads its last 90 days, behind a progress window.
  // A cancelled or failed load can leave a saved account, so the lists load again in every case
  const connectMutation = useMutation({
    mutationKey: SAVE_FORM,
    mutationFn: (form) => connectOrganicAccount(form, loadsNumbersOnConnect(form) ? progress.start() : NO_PROGRESS),
    onMutate: (form) => {
      if (loadsNumbersOnConnect(form)) close();
    },
    onSuccess: () => {
      showToast("success", "Account connected and data synced.");
      close();
    },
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
          <OrganicAccountForm
            key={account?.id ?? "new"}
            account={account}
            isConnecting={connectMutation.isPending}
            onConnect={connectMutation.mutate}
            onClose={close}
            onRemove={() => setIsDeleteOpen(true)}
          />
        </DialogContent>
      </Dialog>

      {account ? (
        <DeleteOrganicAccountDialog
          account={account}
          open={isDeleteOpen}
          onOpenChange={setIsDeleteOpen}
          onDeleted={close}
        />
      ) : null}
      <ConnectProgressModal
        modalProps={progress.modalProps}
        footnote="Follower history covers about the last 30 days (Meta limit)."
      />
    </>
  );
}
