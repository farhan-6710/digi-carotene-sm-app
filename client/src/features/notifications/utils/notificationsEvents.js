import { NOTIFICATIONS_UPDATED_EVENT } from "@/features/notifications/constants/notificationTypes";

export function notifyNotificationsUpdated() {
  window.dispatchEvent(new Event(NOTIFICATIONS_UPDATED_EVENT));
}
