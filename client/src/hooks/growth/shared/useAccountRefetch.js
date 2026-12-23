import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useSyncProgress } from "@/hooks/growth/shared/useSyncProgress";
import { syncAdAccount, syncOrganicAccount } from "@/services/growth/growthSyncService";
import { refreshGrowth } from "@/utils/growth/refreshGrowth";
import { isAbortError } from "@/utils/growth/shared/syncSteps";
import { showToast } from "@/utils/shared/showToast";

// The Refetch button of every Growth page: loads the last 90 days of the account again, behind a progress window
export function useAccountRefetch() {
  const queryClient = useQueryClient();
  const progress = useSyncProgress();

  const refetchMutation = useMutation({
    mutationFn: ({ sync, account }) => sync(account.id, progress.start()),
    onSuccess: async () => {
      // The window stays open until the new numbers are on the screen
      await refreshGrowth(queryClient);
      showToast("success", "Account data refreshed.");
    },
    onError: (error) => {
      if (isAbortError(error)) return showToast("info", "Refetch cancelled. Older numbers are still on screen.");
      showToast("error", error.message);
    },
    onSettled: progress.close,
  });

  function refetchOrganic(account) {
    if (account.platform !== "instagram") {
      showToast("info", "Refetch for Facebook Pages is not available yet. Use Connected accounts to reconnect.");
      return;
    }
    refetchMutation.mutate({ sync: syncOrganicAccount, account });
  }

  return {
    refetchOrganic,
    refetchAd: (account) => refetchMutation.mutate({ sync: syncAdAccount, account }),
    modalProps: progress.modalProps,
  };
}
