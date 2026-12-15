import { describe, expect, test } from "bun:test";

import type { ChecklistItem } from "@/features/tasks-management/types/checklist";
import { checklistProgress, nextSortOrder, orderForDrop, sortChecklist } from "@/features/tasks-management/utils/checklistOrder";

const item = (id: string, sort_order: number, is_done = false): ChecklistItem => ({
  id, task_id: "t", title: id, is_done, sort_order, done_at: null, created_at: `2026-01-0${sort_order > 0 ? 1 : 2}`,
});
const items = [item("a", 10), item("b", 20), item("c", 30)];

describe("checklistOrder", () => {
  test("sorts by sort_order", () => {
    expect(sortChecklist([items[2], items[0], items[1]]).map((i) => i.id)).toEqual(["a", "b", "c"]);
  });

  test("next order is after the last item, or the step when empty", () => {
    expect(nextSortOrder(items)).toBe(30 + 1024);
    expect(nextSortOrder([])).toBe(1024);
  });

  test("moving down lands between target and the next item", () => {
    expect(orderForDrop(items, "a", "b")).toBe(25);
  });

  test("moving up lands between target and the previous item", () => {
    expect(orderForDrop(items, "c", "b")).toBe(15);
  });

  test("moving to the ends goes past the edge", () => {
    expect(orderForDrop(items, "a", "c")).toBe(30 + 1024);
    expect(orderForDrop(items, "c", "a")).toBe(10 - 1024);
  });

  test("dropping on itself or an unknown id changes nothing", () => {
    expect(orderForDrop(items, "a", "a")).toBeNull();
    expect(orderForDrop(items, "a", "zzz")).toBeNull();
  });

  test("counts done items", () => {
    expect(checklistProgress([item("a", 1, true), item("b", 2), item("c", 3, true)])).toEqual({ done: 2, total: 3 });
  });
});
