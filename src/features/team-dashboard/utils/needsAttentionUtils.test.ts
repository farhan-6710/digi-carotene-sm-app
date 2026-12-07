import { describe, expect, test } from "bun:test";

import { toNeedsAttentionItems } from "@/features/team-dashboard/utils/needsAttentionUtils";
import { makeSubtask, makeTask } from "@/test/taskFixtures";

describe("toNeedsAttentionItems", () => {
  test("keeps the existing low-priority-first order and labels tasks and subtasks", () => {
    const items = toNeedsAttentionItems(
      [makeTask({ id: "t-low", priority: "low", title: "Caption" })],
      [makeSubtask({ id: "s-high", priority: "high", title: "Photos" })],
    );
    expect(items.map((item) => item.id)).toEqual(["t-low", "s-high"]);
    expect(items[1]).toMatchObject({ kind: "subtask", label: "Subtask · Photos", priorityLabel: "High" });
    expect(items[0].label).toBe("Task · Caption");
  });

  test("returns an empty list when nothing is open", () => {
    expect(toNeedsAttentionItems([], [])).toEqual([]);
  });
});
