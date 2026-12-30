import { LEARNING_STALE_SYNC_HOURS } from "@/constants/results/learning/learning";

// True when last sync is missing or older than 24 hours
export function isSyncStale(lastSyncedAt) {
  if (!lastSyncedAt) return true;
  const syncedMs = Date.parse(lastSyncedAt);
  if (Number.isNaN(syncedMs)) return true;
  const maxAgeMs = LEARNING_STALE_SYNC_HOURS * 60 * 60 * 1000;
  return Date.now() - syncedMs > maxAgeMs;
}

// How long ago the numbers were loaded: "just now", "5 hours ago" or "2 days ago"
export function formatSyncAge(lastSyncedAt) {
  const syncedMs = Date.parse(lastSyncedAt ?? "");
  if (Number.isNaN(syncedMs)) return "not loaded yet";
  const diffHours = Math.floor((Date.now() - syncedMs) / (60 * 60 * 1000));
  if (diffHours < 1) return "just now";
  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? "" : "s"} ago`;
  const days = Math.floor(diffHours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}
