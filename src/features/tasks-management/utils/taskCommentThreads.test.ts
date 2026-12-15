import { describe, expect, test } from "bun:test";

import { groupCommentThreads } from "@/features/tasks-management/utils/taskCommentThreads";
import type { TaskMessage } from "@/features/tasks-management/types/types";

const comment = (id: string, over: Partial<TaskMessage> = {}): TaskMessage => ({
  id,
  task_id: "t1",
  author_team_member_id: "m1",
  author_client_id: null,
  body: id,
  mentioned_team_member_ids: [],
  mentioned_client_ids: [],
  created_at: "2026-12-15T10:00:00Z",
  parent_comment_id: null,
  edited_at: null,
  deleted_at: null,
  author: null,
  author_client: null,
  ...over,
});

describe("groupCommentThreads", () => {
  test("puts replies under their parent in order", () => {
    const threads = groupCommentThreads([comment("a"), comment("b"), comment("r1", { parent_comment_id: "a" }), comment("r2", { parent_comment_id: "a" })]);
    expect(threads.map((t) => t.root.id)).toEqual(["a", "b"]);
    expect(threads[0].replies.map((r) => r.id)).toEqual(["r1", "r2"]);
  });

  test("drops a deleted comment without replies", () => {
    expect(groupCommentThreads([comment("a", { deleted_at: "x" }), comment("b")]).map((t) => t.root.id)).toEqual(["b"]);
  });

  test("keeps a deleted comment with replies as a marker", () => {
    const [thread] = groupCommentThreads([comment("a", { deleted_at: "x" }), comment("r", { parent_comment_id: "a" })]);
    expect(thread.isDeleted).toBe(true);
    expect(thread.replies).toHaveLength(1);
  });

  test("hides deleted replies, and the parent goes too when nothing is left", () => {
    expect(groupCommentThreads([comment("a", { deleted_at: "x" }), comment("r", { parent_comment_id: "a", deleted_at: "y" })])).toEqual([]);
  });

  test("treats a reply whose parent is missing as a top-level comment", () => {
    expect(groupCommentThreads([comment("r", { parent_comment_id: "gone" })]).map((t) => t.root.id)).toEqual(["r"]);
  });
});
