import axios from "axios";

import { API_URL } from "@/constants/API";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { queryClient } from "@/lib/queryClient";

// Get the signed-in member's unread notifications, newest first
export async function fetchNotifications() {
  const res = await axios({ url: API_URL.GET_NOTIFICATIONS.url, method: API_URL.GET_NOTIFICATIONS.type });
  return res.data;
}

// Count the unread notifications for the bell. Approvals are not in this number
export async function fetchNotificationsCount() {
  const res = await axios({ url: API_URL.GET_NOTIFICATIONS_COUNT.url, method: API_URL.GET_NOTIFICATIONS_COUNT.type });
  return res.data.count;
}

// Mark one notification as read
export async function markNotificationRead(id) {
  const res = await axios({
    url: `${API_URL.MARK_NOTIFICATION_READ.url}/${id}`,
    method: API_URL.MARK_NOTIFICATION_READ.type,
  });
  return res.data;
}

// Send notifications to team members, and refresh the bell and the Notifications page. Tasks call this, and
// they do not use mutations yet
export async function createNotifications(notifications) {
  if (notifications.length === 0) return;

  await axios({
    url: API_URL.CREATE_NOTIFICATIONS.url,
    method: API_URL.CREATE_NOTIFICATIONS.type,
    data: notifications.map((notification) => ({
      recipient_team_member_id: notification.recipientTeamMemberId,
      notification_type: notification.notificationType,
      title: notification.title,
      message: notification.message,
      related_id: notification.relatedId,
    })),
  });
  void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.NOTIFICATIONS });
}
