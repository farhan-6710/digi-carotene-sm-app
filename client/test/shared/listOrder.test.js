import { describe, expect, it } from "vitest";

import { moveItem, sortByIds } from "@/utils/shared/listOrder";

describe("moveItem", () => {
  it("moves one item up, down, and to both ends", () => {
    const list = ["a", "b", "c", "d"];
    expect(moveItem(list, 0, 2)).toEqual(["b", "c", "a", "d"]);
    expect(moveItem(list, 0, 3)).toEqual(["b", "c", "d", "a"]);
    expect(moveItem(list, 3, 0)).toEqual(["d", "a", "b", "c"]);
    expect(moveItem(list, 2, 1)).toEqual(["a", "c", "b", "d"]);
    expect(moveItem(list, 1, 1)).toEqual(list);
  });

  it("leaves the first list alone", () => {
    const list = ["a", "b"];
    moveItem(list, 0, 1);
    expect(list).toEqual(["a", "b"]);
  });
});

describe("sortByIds", () => {
  const items = [{ id: "a" }, { id: "b" }, { id: "c" }];

  it("puts the items in the order of the ids, and leaves the first list alone", () => {
    expect(sortByIds(items, ["c", "a", "b"])).toEqual([{ id: "c" }, { id: "a" }, { id: "b" }]);
    expect(items[0].id).toBe("a");
  });

  it("does without an item that was deleted meanwhile", () => {
    expect(sortByIds(items.slice(0, 2), ["c", "b", "a"])).toEqual([{ id: "b" }, { id: "a" }]);
  });
});
