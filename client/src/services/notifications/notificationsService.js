import axios from "axios";

import { API_URL } from "@/constants/API";

// Get the notifications of the signed-in member or client, newest first: every unread one and the latest that were read
export async function fetchNotifications() {
  const res = await axios({ url: API_URL.GET_NOTIFICATIONS.url, method: API_URL.GET_NOTIFICATIONS.type });
  return res.data;
}

// Count the unread ones for the bell
export async function fetchUnreadNotificationsCount() {
  const res = await axios({
    url: API_URL.GET_UNREAD_NOTIFICATIONS_COUNT.url,
    method: API_URL.GET_UNREAD_NOTIFICATIONS_COUNT.type,
  });
  return res.data.count;
}

// Mark one as read
export async function markNotificationRead(id) {
  const res = await axios({
    url: `${API_URL.MARK_NOTIFICATION_READ.url}/${id}`,
    method: API_URL.MARK_NOTIFICATION_READ.type,
  });
  return res.data;
}

// Mark all of them as read
export async function markAllNotificationsRead() {
  const res = await axios({
    url: API_URL.MARK_ALL_NOTIFICATIONS_READ.url,
    method: API_URL.MARK_ALL_NOTIFICATIONS_READ.type,
  });
  return res.data;
}
