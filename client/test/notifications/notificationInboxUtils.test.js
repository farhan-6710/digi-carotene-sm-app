import { describe, expect, test } from "vitest";

import { mapNotificationsByRelatedId, sortNewestFirst } from "@/features/notifications/utils/notificationInboxUtils";

function makeNotification(id, created_at, related_id) {
  return { id, created_at, related_id };
}

describe("sortNewestFirst", () => {
  test("orders by created_at descending without mutating the input", () => {
    const list = [makeNotification("a", "2026-01-01", null), makeNotification("b", "2026-02-01", null)];
    expect(sortNewestFirst(list).map((n) => n.id)).toEqual(["b", "a"]);
    expect(list[0].id).toBe("a");
  });
});

describe("mapNotificationsByRelatedId", () => {
  test("maps related ids and skips notifications without one", () => {
    const list = [makeNotification("n1", "2026-01-01", "r1"), makeNotification("n2", "2026-01-02", null)];
    expect(mapNotificationsByRelatedId(list)).toEqual({ r1: "n1" });
  });

  test("returns an empty map for no notifications", () => {
    expect(mapNotificationsByRelatedId([])).toEqual({});
  });
});
