import { describe, expect, test } from "vitest";

import { getBreakdownTableMode } from "@/utils/growth/campaigns/breakdownTableMode";

describe("getBreakdownTableMode", () => {
  test("without a split the table shows the days", () => {
    expect(getBreakdownTableMode([])).toEqual({
      isBreakdown: false,
      leadingColumns: [{ label: "Date" }],
      title: "Day by day",
    });
  });

  test("age and gender together give two first columns", () => {
    const mode = getBreakdownTableMode(["gender", "age"]);
    expect(mode.leadingColumns).toEqual([{ label: "Age" }, { label: "Gender" }]);
    expect(mode.title).toBe("By age and gender");
  });

  test("one split gives one first column", () => {
    expect(getBreakdownTableMode(["gender"]).leadingColumns).toEqual([{ label: "Gender" }]);
    expect(getBreakdownTableMode(["placement"])).toMatchObject({ isBreakdown: true, title: "By placement" });
  });
});
