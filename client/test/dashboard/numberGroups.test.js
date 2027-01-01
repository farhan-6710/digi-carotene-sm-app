import { describe, expect, test } from "vitest";

import { getPostWeeks, getTaskPriorityColumns } from "@/utils/dashboard/numberGroups";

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

  test("say in each week what is posted, overdue and upcoming, with today as upcoming", () => {
    const posts = [post("2026-12-22", "posted"), post("2026-12-22"), post("2026-12-23"), post("2026-12-24"), post("2026-12-25")];
    expect(getPostWeeks(posts, NOW)[3].parts.map(({ value }) => value)).toEqual([1, 1, 3]);
  });
});

test("tasks by priority: the highest first, and a task without a date counts too", () => {
  const columns = getTaskPriorityColumns([{ priority: "low", eta_date: null }, { priority: "high", eta_date: null }, { priority: "low", eta_date: null }], NOW);
  expect(columns.map((column) => [column.label, sumOf(column)])).toEqual([["High", 1], ["Medium", 0], ["Low", 2]]);
});
