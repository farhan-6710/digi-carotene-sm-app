import { describe, expect, test } from "bun:test";

import { getBreakdownTableMode } from "@/features/growth-and-analytics/utils/campaigns/breakdownTableMode";

const DATE = [{ label: "DATE" }];

describe("getBreakdownTableMode", () => {
  test("no split keeps the default columns", () => {
    const mode = getBreakdownTableMode([], true, DATE);
    expect(mode).toMatchObject({ isBreakdown: false, leadingColumns: DATE, breakdownTitle: "Age & gender" });
  });

  test("age + gender is two-dimensional", () => {
    const mode = getBreakdownTableMode(["age", "gender"], true, DATE);
    expect(mode.isTwoDimensional).toBe(true);
    expect(mode.leadingColumns).toEqual([{ label: "AGE" }, { label: "GENDER" }]);
  });

  test("single splits and placement title", () => {
    expect(getBreakdownTableMode(["gender"], true, DATE).leadingColumns).toEqual([{ label: "GENDER" }]);
    const placement = getBreakdownTableMode(["placement"], true, DATE);
    expect(placement.leadingColumns).toEqual([{ label: "PLACEMENT" }]);
    expect(placement.breakdownTitle).toBe("Placement");
  });

  test("hidden demographic breakdown ignores the selection", () => {
    expect(getBreakdownTableMode(["age"], false, DATE).isBreakdown).toBe(false);
  });
});
