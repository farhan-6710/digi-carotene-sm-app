import { ACCOUNT_SYNC_CANCELLED_MESSAGE } from "@/constants/results/accounts/accounts";
import { isAbortError } from "@/utils/results/shared/syncSteps";
import { showToast } from "@/utils/shared/showToast";

// Says why connecting an account stopped: the user cancelled it, or it failed
export function showConnectError(error) {
  if (isAbortError(error)) return showToast("info", ACCOUNT_SYNC_CANCELLED_MESSAGE);
  showToast("error", error.message);
}
