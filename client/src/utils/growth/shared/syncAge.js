import { LEARNING_STALE_SYNC_HOURS } from "@/constants/growth/learning/learning";

// True when last sync is missing or older than 24 hours (PDF §4 header)
export function isSyncStale(lastSyncedAt, nowMs = Date.now()) {
  if (!lastSyncedAt) return true;
  const syncedMs = Date.parse(lastSyncedAt);
  if (Number.isNaN(syncedMs)) return true;
  const maxAgeMs = LEARNING_STALE_SYNC_HOURS * 60 * 60 * 1000;
  return nowMs - syncedMs > maxAgeMs;
}

// How long ago the numbers were loaded: "just now", "5h ago" or "2 days ago"
export function formatSyncAge(lastSyncedAt) {
  const syncedMs = Date.parse(lastSyncedAt ?? "");
  if (Number.isNaN(syncedMs)) return "never synced";
  const diffHours = Math.floor((Date.now() - syncedMs) / (60 * 60 * 1000));
  if (diffHours < 1) return "just now";
  if (diffHours < 24) return `${diffHours}h ago`;
  const days = Math.floor(diffHours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}
