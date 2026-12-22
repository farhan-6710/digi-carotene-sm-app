import { ACCOUNT_SYNC_CANCELLED_MESSAGE } from "@/constants/growth/accounts/accountsData";
import { isAbortError } from "@/utils/growth/shared/backfillProgress";
import { errorMessage } from "@/utils/shared/errorMessage";
import { showToast } from "@/utils/shared/showToast";

/** Toast for a failed account save. Returns true when the user cancelled the sync (the caller reloads). */
export function showAccountSaveError(error, fallback) {
  if (isAbortError(error)) {
    showToast("info", ACCOUNT_SYNC_CANCELLED_MESSAGE);
    return true;
  }
  showToast("error", errorMessage(error, fallback));
  return false;
}
