import { describe, expect, test } from "vitest";

import { buildPostsOnTime, getFirstMonths, getOnTimePercent } from "@/utils/dashboard/postsOnTime";

const NOW = new Date(2026, 1, 10, 14, 0);
const FEBRUARY = { year: 2026, month: 2 };
const JANUARY = { year: 2026, month: 1 };
const posted = (planned, posted_date = planned) => ({ status: "posted", to_be_posted_date: planned, posted_date });
const open = (planned) => ({ status: "scheduled", to_be_posted_date: planned, posted_date: null });

test("this month is compared with the one before it, in January with December of last year", () => {
  expect(getFirstMonths(new Date(2026, 11, 22))).toEqual({
    primary: { mode: "month", year: 2026, month: 12 },
    compare: { mode: "month", year: 2026, month: 11 },
  });
  expect(getFirstMonths(new Date(2027, 0, 31)).compare).toEqual({ mode: "month", year: 2026, month: 12 });
  expect(getFirstMonths(new Date(2026, 2, 31)).compare).toEqual({ mode: "month", year: 2026, month: 2 });
});

describe("the posts that went out on time", () => {
  test("are those posted on the planned day or before", () => {
    expect(getOnTimePercent([posted("2026-02-03"), posted("2026-02-20", "2026-02-09")], NOW)).toBe(100);
    expect(getOnTimePercent([posted("2026-02-03"), posted("2026-02-03", "2026-02-04")], NOW)).toBe(50);
  });

  test("a post that should be out counts as not on time, one of today or later not yet", () => {
    expect(getOnTimePercent([posted("2026-02-03"), open("2026-02-09")], NOW)).toBe(50);
    expect(getOnTimePercent([posted("2026-02-03"), open("2026-02-10"), open("2026-02-20")], NOW)).toBe(100);
  });

  test("have no percentage before anything was due", () => {
    expect(getOnTimePercent([open("2026-02-20")], NOW)).toBeNull();
  });
});

describe("the lines of the two months", () => {
  const build = (values) =>
    buildPostsOnTime({ primary: FEBRUARY, compare: JANUARY, primaryPosts: [], comparePosts: [], ...values }, NOW);

  test("grow with every posted post, and the line of this month ends today", () => {
    const chart = build({
      primaryPosts: [posted("2026-02-03"), posted("2026-02-03"), open("2026-02-04")],
      comparePosts: [posted("2026-01-31")],
    });
    expect(chart.points).toHaveLength(31);
    expect(chart.points[1]).toEqual({ day: "2", primary: 0, compare: 0 });
    expect(chart.points[9]).toEqual({ day: "10", primary: 2, compare: 0 });
    expect(chart.points[10].primary).toBeNull();
    expect(chart.points[30]).toEqual({ day: "31", primary: null, compare: 1 });
  });

  test("this month is compared with the same days, a past month with the whole one", () => {
    const comparePosts = [posted("2026-01-05"), posted("2026-01-20")];
    expect(build({ comparePosts })).toMatchObject({ compareTotal: 1, comparedDays: "day 1 to 10" });
    expect(
      buildPostsOnTime({ primary: { year: 2026, month: 12 }, compare: { year: 2026, month: 11 }, primaryPosts: [], comparePosts: [] }, new Date(2026, 11, 31)),
    ).toMatchObject({ comparedDays: "day 1 to 30" });
    expect(build({ primary: { year: 2025, month: 12 }, comparePosts })).toMatchObject({
      compareTotal: 2,
      comparedDays: "the whole month",
    });
  });

  test("a month that has not begun has no line", () => {
    expect(build({ primary: { year: 2026, month: 3 } }).points[0].primary).toBeNull();
  });
});
