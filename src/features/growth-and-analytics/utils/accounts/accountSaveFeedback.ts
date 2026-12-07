import { ACCOUNT_SYNC_CANCELLED_MESSAGE } from "@/features/growth-and-analytics/constants/accounts/accountsData";
import { isAbortError } from "@/features/growth-and-analytics/utils/shared/backfillProgress";
import { errorMessage } from "@/shared/utils/errorMessage";
import { showToast } from "@/shared/utils/showToast";

/** Toast for a failed account save. Returns true when the user cancelled the sync (the caller reloads). */
export function showAccountSaveError(error: unknown, fallback: string): boolean {
  if (isAbortError(error)) {
    showToast("info", ACCOUNT_SYNC_CANCELLED_MESSAGE);
    return true;
  }
  showToast("error", errorMessage(error, fallback));
  return false;
}
