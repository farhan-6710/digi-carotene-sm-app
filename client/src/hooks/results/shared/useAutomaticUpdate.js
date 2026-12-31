import { useEffect } from "react";
import { useMutation, useMutationState, useQueryClient } from "@tanstack/react-query";

import { UPDATE_NUMBERS } from "@/hooks/results/shared/useAccountRefetch";
import { usePermission } from "@/hooks/shared/usePermission";
import { syncAdAccount, syncOrganicAccount } from "@/services/results/updateNumbersService";
import { refreshResults } from "@/utils/results/refreshResults";
import { claimAutomaticUpdate } from "@/utils/results/shared/automaticUpdate";

// Loads old numbers again when someone who may change the account opens it, without a window or a message.
// Gives how the last update of this account goes, also one that a click or another page started
export function useAutomaticUpdate(account) {
  const queryClient = useQueryClient();
  const canSaveTime = usePermission().can("results.create");

  const { mutate } = useMutation({
    mutationKey: UPDATE_NUMBERS,
    mutationFn: ({ sync, account }) => sync(account.id, { signal: new AbortController().signal, onStep: () => {} }),
    onSuccess: () => refreshResults(queryClient),
  });

  const updates = useMutationState({ filters: { mutationKey: UPDATE_NUMBERS }, select: (mutation) => mutation.state });
  const status = updates.findLast((update) => update.variables.account.id === account?.id)?.status;
  const isUpdating = status === "pending";

  useEffect(() => {
    if (!account || isUpdating || !claimAutomaticUpdate(account, canSaveTime)) return;
    mutate({ sync: account.platform === "instagram" ? syncOrganicAccount : syncAdAccount, account });
  }, [account, canSaveTime, isUpdating, mutate]);

  return { isUpdating, hasFailed: status === "error" };
}
