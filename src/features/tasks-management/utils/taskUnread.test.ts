import { describe, expect, test } from "bun:test";

import type { TaskMessage } from "@/features/tasks-management/types/types";
import { firstUnreadCommentId, unreadComments, unreadLabel } from "@/features/tasks-management/utils/taskUnread";

const comment = (id: string, author: string | null, createdAt: string, deletedAt: string | null = null) =>
  ({ id, author_team_member_id: author, created_at: createdAt, deleted_at: deletedAt }) as TaskMessage;

const messages = [
  comment("a", "other", "2026-12-01T10:00:00Z"),
  comment("b", "me", "2026-12-01T11:00:00Z"),
  comment("c", "other", "2026-12-01T12:00:00Z"),
  comment("d", null, "2026-12-01T13:00:00Z"),
  comment("e", "other", "2026-12-01T14:00:00Z", "2026-12-01T15:00:00Z"),
];

describe("unreadComments", () => {
  test("counts every comment by others when never read", () => {
    const ids = unreadComments({ messages, lastReadAt: null, teamMemberId: "me" }).map((m) => m.id);
    expect(ids).toEqual(["a", "c", "d"]);
  });

  test("counts only comments after the last read time, not my own or deleted", () => {
    const ids = unreadComments({ messages, lastReadAt: "2026-12-01T11:30:00Z", teamMemberId: "me" }).map((m) => m.id);
    expect(ids).toEqual(["c", "d"]);
  });
});

describe("firstUnreadCommentId", () => {
  test("returns the oldest unread comment", () => {
    expect(firstUnreadCommentId({ messages, lastReadAt: "2026-12-01T11:30:00Z", teamMemberId: "me" })).toBe("c");
  });

  test("returns null when everything is read", () => {
    expect(firstUnreadCommentId({ messages, lastReadAt: "2026-12-02T00:00:00Z", teamMemberId: "me" })).toBeNull();
  });
});

describe("unreadLabel", () => {
  test("caps large counts", () => {
    expect(unreadLabel(7)).toBe("7");
    expect(unreadLabel(120)).toBe("99+");
  });
});
