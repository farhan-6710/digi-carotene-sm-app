import { describe, expect, test } from "vitest";

import { buildPublishingComparisonChart, formatGrowthLabel, getFirstMonths } from "@/utils/dashboard/publishingComparisonUtils";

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

test("this month is compared with the one before it, in January with December of last year", () => {
  expect(getFirstMonths(new Date(2026, 11, 22))).toEqual({
    primary: { mode: "month", year: 2026, month: 12 },
    compare: { mode: "month", year: 2026, month: 11 },
  });
  expect(getFirstMonths(new Date(2027, 0, 31)).compare).toEqual({ mode: "month", year: 2026, month: 12 });
  expect(getFirstMonths(new Date(2026, 2, 31)).compare).toEqual({ mode: "month", year: 2026, month: 2 });
});

describe("buildPublishingComparisonChart", () => {
  const FEBRUARY = { year: 2026, month: 2 };
  const JANUARY = { year: 2026, month: 1 };
  const post = (to_be_posted_date) => ({ to_be_posted_date });
  const build = (primaryPosts, comparePosts, compare = JANUARY) =>
    buildPublishingComparisonChart({ primary: FEBRUARY, compare, primaryPosts, comparePosts });

  test("has as many days as the longer month and counts by planned day", () => {
    const chart = build([post("2026-02-03"), post("2026-02-03")], [post("2026-01-31")]);
    expect(chart.points).toHaveLength(31);
    expect(chart.points[2]).toEqual({ day: "3", currentMonth: 2, previousMonth: 0 });
    expect(chart.points[30]).toEqual({ day: "31", currentMonth: 0, previousMonth: 1 });
    expect(chart).toMatchObject({ primaryLabel: "Feb 2026", compareLabel: "Jan 2026", growthPercent: 100 });
  });

  test("grows 100% from nothing, and by nothing when both are empty or the same month", () => {
    const posts = [post("2026-02-03")];
    expect(build(posts, []).growthPercent).toBe(100);
    expect(build([], []).growthPercent).toBeNull();
    expect(build([], posts).growthPercent).toBe(-100);
    expect(build(posts, posts, FEBRUARY).growthPercent).toBe(0);
  });
});
