import type { AppNotification } from "@/features/notifications/types/types";

/** Newest first. */
export function sortNewestFirst(notifications: AppNotification[]): AppNotification[] {
  return [...notifications].sort((a, b) => b.created_at.localeCompare(a.created_at));
}

/** Approval request id → notification id, from unread approval notifications. */
export function mapNotificationsByRelatedId(notifications: AppNotification[]): Record<string, string> {
  const idMap: Record<string, string> = {};
  for (const notification of notifications) {
    if (notification.related_id) idMap[notification.related_id] = notification.id;
  }
  return idMap;
}
