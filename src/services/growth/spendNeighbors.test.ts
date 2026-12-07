import { describe, expect, test } from "bun:test";

import { findSpendNeighbors } from "@/services/growth/spendNeighbors";

const ROWS = [
  { id: "a", spend: 10 },
  { id: "b", spend: 50 },
  { id: "a", spend: 30 },
  { id: "c", spend: 5 },
];

describe("findSpendNeighbors", () => {
  test("orders ids by summed spend and returns both neighbours", () => {
    // Totals: b 50, a 40, c 5.
    expect(findSpendNeighbors(ROWS, "a")).toEqual({ previousId: "b", nextId: "c" });
  });

  test("has no previous for the top id and no next for the last", () => {
    expect(findSpendNeighbors(ROWS, "b")).toEqual({ previousId: null, nextId: "a" });
    expect(findSpendNeighbors(ROWS, "c")).toEqual({ previousId: "a", nextId: null });
  });

  test("returns nulls when the id is missing or there are no rows", () => {
    expect(findSpendNeighbors(ROWS, "z")).toEqual({ previousId: null, nextId: null });
    expect(findSpendNeighbors([], "a")).toEqual({ previousId: null, nextId: null });
  });

  test("adds spend sent as numeric text", () => {
    const rows = [
      { id: "x", spend: Number("2") },
      { id: "y", spend: 1 },
    ];
    expect(findSpendNeighbors(rows, "y").previousId).toBe("x");
  });
});
