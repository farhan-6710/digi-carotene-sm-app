import { describe, expect, test } from "vitest";

import { getNotificationPath, getSentText } from "@/utils/notifications/notificationUtils";

describe("where a notification leads", () => {
  test("a task opens its page, a new lead its page", () => {
    expect(getNotificationPath({ notification_type: "task", related_id: "t1" })).toBe("/team-portal/tasks/t1");
    expect(getNotificationPath({ notification_type: "lead_assigned", related_id: "l1" })).toBe("/team-portal/leads/l1");
  });

  test("the daily task mail has no single task, so it opens the list", () => {
    expect(getNotificationPath({ notification_type: "task_digest", related_id: null })).toBe("/team-portal/tasks");
  });
});

describe("when a notification came", () => {
  const now = new Date(2026, 11, 20, 12, 0);

  test("in words for a week, then the day", () => {
    expect(getSentText(new Date(2026, 11, 20, 11, 55), now)).toBe("5 minutes ago");
    expect(getSentText(new Date(2026, 11, 10, 9, 0), now)).toBe("Dec 10");
  });
});
