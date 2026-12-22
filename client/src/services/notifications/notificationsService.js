import axios from "axios";

import { API_URL } from "@/constants/API";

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
