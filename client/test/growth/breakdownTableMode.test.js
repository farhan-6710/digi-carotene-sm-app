import { describe, expect, test } from "vitest";

import { getBreakdownTableMode } from "@/utils/growth/campaigns/breakdownTableMode";

const DATE = [{ label: "Date" }];

describe("getBreakdownTableMode", () => {
  test("no split keeps the default columns", () => {
    const mode = getBreakdownTableMode([], true, DATE);
    expect(mode).toMatchObject({ isBreakdown: false, leadingColumns: DATE, breakdownTitle: "Age & gender" });
  });

  test("age + gender is two-dimensional", () => {
    const mode = getBreakdownTableMode(["age", "gender"], true, DATE);
    expect(mode.isTwoDimensional).toBe(true);
    expect(mode.leadingColumns).toEqual([{ label: "Age" }, { label: "Gender" }]);
  });

  test("single splits and placement title", () => {
    expect(getBreakdownTableMode(["gender"], true, DATE).leadingColumns).toEqual([{ label: "Gender" }]);
    const placement = getBreakdownTableMode(["placement"], true, DATE);
    expect(placement.leadingColumns).toEqual([{ label: "Placement" }]);
    expect(placement.breakdownTitle).toBe("Placement");
  });

  test("hidden demographic breakdown ignores the selection", () => {
    expect(getBreakdownTableMode(["age"], false, DATE).isBreakdown).toBe(false);
  });
});
