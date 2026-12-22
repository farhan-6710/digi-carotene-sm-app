import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ConnectProgressModal } from "@/components/growth/accounts/ConnectProgressModal";
import { DeleteOrganicAccountDialog } from "@/components/growth/accounts/DeleteOrganicAccountDialog";
import { OrganicAccountForm } from "@/components/growth/accounts/OrganicAccountForm";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useBackfillModal } from "@/hooks/growth/shared/useBackfillModal";
import { connectOrganicAccount } from "@/services/growth/organicAccountConnectService";
import { organicSaveWillBackfill } from "@/utils/growth/accounts/accountFormUtils";
import { showConnectError } from "@/utils/growth/accounts/showConnectError";
import { refreshGrowth } from "@/utils/growth/refreshGrowth";
import { showToast } from "@/utils/shared/showToast";

// Connects, changes or removes an Instagram or Facebook account. account: null connects a new one
export function OrganicAccountDialog({ account, open, onOpenChange }) {
  const queryClient = useQueryClient();
  const progress = useBackfillModal();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const close = () => onOpenChange(false);

  // Connect the account. This still runs in the browser. Instagram also loads its last 90 days, behind a progress window.
  // A cancelled or failed load can leave a saved account, so the lists load again in every case
  const connectMutation = useMutation({
    mutationFn: (form) =>
      connectOrganicAccount(form, organicSaveWillBackfill(form, null) ? progress.progressOptions() : undefined),
    onMutate: (form) => {
      if (!organicSaveWillBackfill(form, null)) return;
      close();
      progress.begin("Follower history covers about the last 30 days (Meta limit).");
    },
    onSuccess: () => {
      showToast("success", "Account connected and data synced.");
      close();
    },
    onError: showConnectError,
    onSettled: () => {
      progress.setOpen(false);
      refreshGrowth(queryClient);
    },
  });

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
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
      <ConnectProgressModal progress={progress} />
    </>
  );
}
