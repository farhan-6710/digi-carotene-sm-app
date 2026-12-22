import { NOTIFICATIONS_UPDATED_EVENT } from "@/constants/notifications/notificationTypes";

export function notifyNotificationsUpdated() {
  window.dispatchEvent(new Event(NOTIFICATIONS_UPDATED_EVENT));
}
