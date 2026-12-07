import { describe, expect, test } from "bun:test";

import { toLatestThreads, toMentionItems } from "@/features/chat/utils/chatInboxUtils";

const row = (threadId: string, created_at: string, body: string | null = "hi") => ({
  body,
  created_at,
  threadId,
  threadTitle: "Launch",
});

describe("toLatestThreads", () => {
  test("keeps the newest message per thread, newest thread first", () => {
    const threads = toLatestThreads(
      "task",
      [row("t1", "2026-12-01", "old"), row("t2", "2026-12-03"), row("t1", "2026-12-02", "new")],
      false,
    );
    expect(threads.map((thread) => [thread.id, thread.preview])).toEqual([
      ["t2", "hi"],
      ["t1", "new"],
    ]);
  });

  test("falls back to a kind title and an empty preview", () => {
    const [thread] = toLatestThreads("project", [{ ...row("p1", "2026-12-01", null), threadTitle: null }], false);
    expect(thread).toMatchObject({ title: "Project", preview: "" });
  });
});

describe("toMentionItems", () => {
  test("returns no items for no rows", () => {
    expect(toMentionItems("task", [], true)).toEqual([]);
  });
});
