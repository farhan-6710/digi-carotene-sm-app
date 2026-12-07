import { describe, expect, test } from "bun:test";

import { formatGrowthLabel } from "@/features/team-dashboard/utils/publishingComparisonUtils";

describe("formatGrowthLabel", () => {
  test("adds a plus sign and rounds to one decimal", () => {
    expect(formatGrowthLabel(12.46, "Nov")).toBe("+12.5% vs Nov");
  });

  test("keeps the minus sign and shows zero without a sign", () => {
    expect(formatGrowthLabel(-3, "Nov")).toBe("-3% vs Nov");
    expect(formatGrowthLabel(0, "Nov")).toBe("0% vs Nov");
  });

  test("returns null when growth is unknown", () => {
    expect(formatGrowthLabel(null, "Nov")).toBeNull();
  });
});
