import { describe, expect, test } from "vitest";

import { toNeedsAttentionItems } from "@/utils/dashboard/needsAttentionUtils";
import { makeSubtask, makeTask } from "../tasks/taskFixtures";

describe("toNeedsAttentionItems", () => {
  test("lists highest priority first and labels tasks and subtasks", () => {
    const items = toNeedsAttentionItems([
      makeTask({ id: "t-low", priority: "low", title: "Caption" }),
      { ...makeSubtask({ id: "s-high", priority: "high", title: "Photos" }), parent_id: "t-9" },
    ]);
    expect(items.map((item) => item.id)).toEqual(["s-high", "t-low"]);
    expect(items[0]).toMatchObject({ kind: "subtask", label: "Subtask · Photos", priorityLabel: "High" });
    expect(items[1].label).toBe("Task · Caption");
  });

  test("returns an empty list when nothing is open", () => {
    expect(toNeedsAttentionItems([])).toEqual([]);
  });
});
