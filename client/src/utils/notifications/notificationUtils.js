// The notifications in each table on the Notifications page. The order stays the same
export const getTaskNotifications = (notifications) =>
  notifications.filter(({ notification_type }) => ["task", "task_digest"].includes(notification_type));

export const getPostDigestNotifications = (notifications) =>
  notifications.filter(({ notification_type }) => notification_type === "post_digest");

// Which notification belongs to which approval request: { requestId: notificationId }.
// A pending approval without one has no dismiss button
export function getApprovalNotificationIds(notifications) {
  return Object.fromEntries(
    notifications
      .filter(({ notification_type, related_id }) => notification_type === "approval" && related_id)
      .map(({ related_id, id }) => [related_id, id]),
  );
}
