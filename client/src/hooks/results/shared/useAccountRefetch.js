import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useSyncProgress } from "@/hooks/results/shared/useSyncProgress";
import { syncAdAccount, syncOrganicAccount } from "@/services/results/updateNumbersService";
import { refreshResults } from "@/utils/results/refreshResults";
import { isAbortError } from "@/utils/results/shared/syncSteps";
import { showToast } from "@/utils/shared/showToast";

// Names every update of an account. Its variables are { sync, account }
export const UPDATE_NUMBERS = ["update-numbers"];

// The "Update numbers" button of every page with results: loads the last 90 days of the account again, behind a progress window
export function useAccountRefetch() {
  const queryClient = useQueryClient();
  const progress = useSyncProgress();

  const refetchMutation = useMutation({
    mutationKey: UPDATE_NUMBERS,
    mutationFn: ({ sync, account }) => sync(account.id, progress.start()),
    onSuccess: async () => {
      // The window stays open until the new numbers are on the screen
      await refreshResults(queryClient);
      showToast("success", "Numbers updated.");
    },
    onError: (error) => {
      if (isAbortError(error)) return showToast("info", "Cancelled. The older numbers are still here.");
      showToast("error", error.message);
    },
    onSettled: progress.close,
  });

  function refetchOrganic(account) {
    if (account.platform !== "instagram") {
      showToast("info", "The numbers of a Facebook Page are always up to date.");
      return;
    }
    refetchMutation.mutate({ sync: syncOrganicAccount, account });
  }

  return {
    refetchOrganic,
    refetchAd: (account) => refetchMutation.mutate({ sync: syncAdAccount, account }),
    dialogProps: progress.dialogProps,
  };
}
