export const NOTIFICATION_TYPES = [
  "approval",
  "post_digest",
  "task",
  "task_digest",
];

export const NOTIFICATION_STATUSES = ["unread", "read"];

export const NOTIFICATIONS_UPDATED_EVENT = "notifications-updated";

export const postDigestDirectoryConfig = {
  title: "Post digest",
  description: "Daily posting reminders sent with your midnight email.",
  gridClass: "grid-cols-[minmax(0,1.4fr)_minmax(0,2fr)_minmax(0,0.8fr)_5rem]",
  columns: [
    { label: "TITLE" },
    { label: "MESSAGE" },
    { label: "SENT" },
    { label: "ACTIONS", align: "right" },
  ],
  emptyMessage: "No unread post digest notifications.",
};

export const taskNotificationsDirectoryConfig = {
  title: "Tasks",
  description:
    "Assignment alerts, dependency mentions, project oversight, and midnight high-priority digests.",
  gridClass: "grid-cols-[minmax(0,1.4fr)_minmax(0,2fr)_minmax(0,0.8fr)_5rem]",
  columns: [
    { label: "TITLE" },
    { label: "MESSAGE" },
    { label: "SENT" },
    { label: "ACTIONS", align: "right" },
  ],
  emptyMessage: "No unread task notifications.",
};
