import { describe, expect, test } from "vitest";

import {
  getApprovalNotificationIds,
  getPostDigestNotifications,
  getTaskNotifications,
} from "@/utils/notifications/notificationUtils";

const NOTIFICATIONS = [
  { id: "n1", notification_type: "task_digest", related_id: null },
  { id: "n2", notification_type: "approval", related_id: "r1" },
  { id: "n3", notification_type: "post_digest", related_id: null },
  { id: "n4", notification_type: "task", related_id: "t1" },
  { id: "n5", notification_type: "approval", related_id: null },
];
const ids = (notifications) => notifications.map(({ id }) => id);

describe("the tables on the Notifications page", () => {
  test("tasks and task digests share one table, in the order they came", () => {
    expect(ids(getTaskNotifications(NOTIFICATIONS))).toEqual(["n1", "n4"]);
  });

  test("post digests have their own table", () => {
    expect(ids(getPostDigestNotifications(NOTIFICATIONS))).toEqual(["n3"]);
  });
});

describe("the dismiss button of an approval", () => {
  test("finds the approval's notification and skips the ones without a request", () => {
    expect(getApprovalNotificationIds(NOTIFICATIONS)).toEqual({ r1: "n2" });
  });

  test("is not there without notifications", () => {
    expect(getApprovalNotificationIds([])).toEqual({});
  });
});
