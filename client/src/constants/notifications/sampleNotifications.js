import { subHours, subMinutes } from "date-fns";

const task = (id, key, label) => ({ type: "task", id, key, label });

// Invented notifications, only to show how the page looks. Delete this file when the server sends real ones.
// Each has the shape the server will send, see "Notifications" in docs/ARCHITECTURE.md
export function getSampleNotifications(now) {
  const rows = [
    {
      type: "mention",
      actor: { id: "p1", name: "Asha Rao" },
      target: task("t1", "DC-214", "Festival reel, final cut"),
      text: "@You please check the music in the last 5 seconds before it goes to the client.",
      sentAt: subMinutes(now, 6),
    },
    {
      type: "review_requested",
      actor: { id: "p2", name: "Kabir Shah" },
      target: task("t2", "DC-209", "Carousel for the winter menu"),
      sentAt: subMinutes(now, 48),
    },
    {
      type: "lead_assigned",
      actor: { id: "p3", name: "Meera Iyer" },
      target: { type: "leads", id: null, label: null },
      count: 12,
      sentAt: subHours(now, 2),
    },
    {
      type: "reply",
      actor: { id: "p4", name: "Bluebird Cafe" },
      target: task("t3", "DC-198", "Menu photos"),
      text: "Yes, the second one is perfect. Please use it for the cover too.",
      sentAt: subHours(now, 3),
      isRead: true,
    },
    {
      type: "task_unblocked",
      actor: null,
      target: task("t4", "DC-201", "Landing page banner"),
      sentAt: subHours(now, 25),
    },
    {
      type: "changes_requested",
      actor: { id: "p1", name: "Asha Rao" },
      target: task("t5", "DC-187", "Opening day story"),
      text: "The logo is cut off on small phones.",
      sentAt: subHours(now, 27),
      isRead: true,
    },
    {
      type: "lead_assigned",
      actor: { id: "p3", name: "Meera Iyer" },
      target: { type: "lead", id: "l1", label: "Sunrise Dental" },
      sentAt: subHours(now, 74),
      isRead: true,
    },
    {
      type: "task_blocked",
      actor: { id: "p2", name: "Kabir Shah" },
      target: task("t6", "DC-176", "Product shoot edit"),
      text: "Waiting for the raw files.",
      sentAt: subHours(now, 98),
      isRead: true,
    },
    {
      type: "task_assigned",
      actor: { id: "p1", name: "Asha Rao" },
      target: task("t7", "DC-171", "Captions for next week"),
      sentAt: subHours(now, 220),
      isRead: true,
    },
  ];

  return rows.map(({ type, actor, target, text = null, count = 1, sentAt, isRead = false }, index) => ({
    id: `sample-${index}`,
    type,
    actor,
    target,
    text,
    count,
    read_at: isRead ? sentAt.toISOString() : null,
    created_at: sentAt.toISOString(),
  }));
}
