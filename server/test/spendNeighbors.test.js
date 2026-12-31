import { describe, expect, test } from "vitest";

import { findSpendNeighbors } from "../lib/results/spendNeighbors";

const ROWS = [
  { id: "a", spend: 10 },
  { id: "b", spend: 50 },
  { id: "a", spend: 30 },
  { id: "c", spend: 5 },
];

describe("findSpendNeighbors", () => {
  test("orders ids by summed spend and returns both neighbours", () => {
    // Totals: b 50, a 40, c 5.
    expect(findSpendNeighbors(ROWS, "a")).toEqual({ previous_id: "b", next_id: "c" });
  });

  test("has no previous for the top id and no next for the last", () => {
    expect(findSpendNeighbors(ROWS, "b")).toEqual({ previous_id: null, next_id: "a" });
    expect(findSpendNeighbors(ROWS, "c")).toEqual({ previous_id: "a", next_id: null });
  });

  test("returns nulls when the id is missing or there are no rows", () => {
    expect(findSpendNeighbors(ROWS, "z")).toEqual({ previous_id: null, next_id: null });
    expect(findSpendNeighbors([], "a")).toEqual({ previous_id: null, next_id: null });
  });

  test("adds spend sent as numeric text", () => {
    const rows = [
      { id: "x", spend: "2" },
      { id: "x", spend: "9" },
      { id: "y", spend: 10 },
    ];
    expect(findSpendNeighbors(rows, "y").previous_id).toBe("x");
  });

  test("equal spend is ordered by id, so next visits each one once", () => {
    const rows = ["c", "a", "d", "b"].map((id) => ({ id, spend: 7 }));
    const visited = ["a"];
    for (let next = "a"; (next = findSpendNeighbors(rows, next).next_id); ) visited.push(next);
    expect(visited).toEqual(["a", "b", "c", "d"]);
  });
});
