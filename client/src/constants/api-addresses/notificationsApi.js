import { BASE, REQUEST_TYPE } from "@/constants/apiBase";

// Addresses for the member's own notifications. One of them is at /notifications/:id
export const NOTIFICATIONS_API = {
  GET_NOTIFICATIONS: { url: `${BASE}/notifications`, type: REQUEST_TYPE.GET },
  GET_UNREAD_NOTIFICATIONS_COUNT: { url: `${BASE}/notifications/unread/count`, type: REQUEST_TYPE.GET },
  MARK_NOTIFICATION_READ: { url: `${BASE}/notifications`, type: REQUEST_TYPE.PUT },
  MARK_ALL_NOTIFICATIONS_READ: { url: `${BASE}/notifications`, type: REQUEST_TYPE.PUT },
};
