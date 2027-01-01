import { describe, expect, test } from "vitest";

import { getOverdueAges, getPostWeeks, getTaskPriorityColumns } from "@/utils/dashboard/numberGroups";

const NOW = new Date(2026, 11, 23, 14, 0);
const post = (to_be_posted_date, status = "scheduled") => ({ to_be_posted_date, status });
const sumOf = ({ parts }) => parts.reduce((sum, { value }) => sum + value, 0);

describe("the posts of a month by week", () => {
  test("have a column for every seven days, and the last one for the days that are left", () => {
    const labels = (now) => getPostWeeks([], now).map(({ label }) => label);
    expect(labels(NOW)).toEqual(["1–7", "8–14", "15–21", "22–28", "29–31"]);
    expect(labels(new Date(2027, 1, 5))).toEqual(["1–7", "8–14", "15–21", "22–28"]);
    expect(labels(new Date(2028, 1, 5)).at(-1)).toBe("29");
  });

  test("count the first and the last day of a week in it, and every post once", () => {
    const days = ["2026-12-01", "2026-12-07", "2026-12-08", "2026-12-28", "2026-12-29", "2026-12-31"];
    expect(getPostWeeks(days.map((day) => post(day)), NOW).map(sumOf)).toEqual([2, 1, 0, 1, 2]);
  });

  test("say in each week what is posted, overdue, due today and upcoming", () => {
    const posts = [post("2026-12-22", "posted"), post("2026-12-22"), post("2026-12-23"), post("2026-12-24"), post("2026-12-25")];
    expect(getPostWeeks(posts, NOW)[3].parts.map(({ value }) => value)).toEqual([1, 1, 1, 2]);
  });
});

describe("overdue work by age", () => {
  const countsOf = (...days) => getOverdueAges(days, NOW).map(({ value }) => value);

  test("the longest first: over 30 days, 8 to 30 days, 1 to 7 days", () => {
    expect(countsOf("2026-11-22", "2026-11-23", "2026-12-15", "2026-12-16", "2026-12-22")).toEqual([1, 2, 2]);
  });

  test("what became overdue today is in its first day", () => {
    expect(countsOf("2026-12-23")).toEqual([0, 0, 1]);
  });
});

test("tasks by priority: the highest first, and a task without a date counts too", () => {
  const columns = getTaskPriorityColumns([{ priority: "low", eta_date: null }, { priority: "high", eta_date: null }, { priority: "low", eta_date: null }], NOW);
  expect(columns.map((column) => [column.label, sumOf(column)])).toEqual([["High", 1], ["Medium", 0], ["Low", 2]]);
});
