/** Newest first. */
export function sortNewestFirst(notifications) {
  return [...notifications].sort((a, b) => b.created_at.localeCompare(a.created_at));
}

/** Approval request id → notification id, from unread approval notifications. */
export function mapNotificationsByRelatedId(notifications) {
  const idMap = {};
  for (const notification of notifications) {
    if (notification.related_id) idMap[notification.related_id] = notification.id;
  }
  return idMap;
}
