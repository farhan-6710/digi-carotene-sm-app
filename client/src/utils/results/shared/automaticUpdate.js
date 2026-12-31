import { AUTOMATIC_UPDATE_STORAGE_KEY } from "@/constants/results/shared/accountUrlParams";
import { isSyncStale } from "@/utils/results/shared/syncAge";

// True when the old numbers of this account should load without a click. Only the first call in a visit says so,
// and a visit lasts as long as the browser tab. The numbers of a Facebook Page are always fresh.
// canSaveTime: may this person change the account? Else the time of the update is not saved, and every visit would start it
export function claimAutomaticUpdate(account, canSaveTime) {
  if (!canSaveTime || account.platform === "facebook" || !isSyncStale(account.last_synced_at)) return false;

  const storageKey = AUTOMATIC_UPDATE_STORAGE_KEY + account.id;
  try {
    if (sessionStorage.getItem(storageKey)) return false;
    sessionStorage.setItem(storageKey, "started");
    return true;
  } catch {
    return false; // the browser blocks its storage, so every page would start it again
  }
}
