import { describe, expect, test } from "bun:test";

import type { ChatInboxSnapshot } from "@/features/chat/types/types";
import { toChatListItems } from "@/features/chat/utils/chatListUtils";

const inbox: ChatInboxSnapshot = {
  projectThreads: [
    { id: "p1", kind: "project", title: "Acme", preview: "Hi", updatedAt: "2026-12-07T10:00:00Z", href: "/p1" },
    { id: "p2", kind: "project", title: "Beta", preview: "Yo", updatedAt: "2026-12-07T10:00:00Z", href: "/p2" },
  ],
  taskThreads: [],
  mentions: [{ id: "m1", kind: "task", title: "Task", body: "@you", createdAt: "2026-12-07T10:00:00Z", href: "/m1" }],
};
const none = { projects: new Set<string>(), tasks: new Set<string>(), mentions: new Set<string>() };

describe("toChatListItems", () => {
  test("lists the active tab and hides dismissed items", () => {
    const dismissed = { ...none, projects: new Set(["p1"]) };
    expect(toChatListItems("projects", inbox, dismissed).map((item) => item.id)).toEqual(["p2"]);
  });

  test("uses the mention body as the preview", () => {
    expect(toChatListItems("mentions", inbox, none)[0].preview).toBe("@you");
  });

  test("returns an empty list for an empty tab", () => {
    expect(toChatListItems("tasks", inbox, none)).toEqual([]);
  });
});
