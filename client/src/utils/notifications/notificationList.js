import { isSameDay, subDays } from "date-fns";

import { NOTIFICATION_TYPES } from "@/constants/notifications/notificationTypes";

// The notifications of a tab
export function filterByTab(notifications, tab) {
  if (tab === "all") return notifications;
  return notifications.filter((notification) => NOTIFICATION_TYPES[notification.type].tab === tab);
}

export const countUnread = (notifications) => notifications.filter((notification) => !notification.read_at).length;

// The notifications under Today, Yesterday and Earlier, without empty groups: [{ label, rows }]
export function groupByDay(notifications, now) {
  const isOn = (notification, day) => isSameDay(new Date(notification.created_at), day);
  const today = notifications.filter((notification) => isOn(notification, now));
  const yesterday = notifications.filter((notification) => isOn(notification, subDays(now, 1)));
  const earlier = notifications.filter((notification) => !today.includes(notification) && !yesterday.includes(notification));
  return [
    { label: "Today", rows: today },
    { label: "Yesterday", rows: yesterday },
    { label: "Earlier", rows: earlier },
  ].filter((group) => group.rows.length > 0);
}
