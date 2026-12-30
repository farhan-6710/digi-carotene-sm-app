import { afterEach, describe, expect, test, vi } from "vitest";

import {
  getBreakdownDays,
  getFollowerDays,
  getPageDays,
  getSyncDays,
  isInDays,
  splitDays,
  startOfDay,
} from "../results/resultsDates";

const countDays = ({ from, to }) => (Date.parse(to) - Date.parse(from)) / 86_400_000 + 1;
const setNow = (moment) => vi.useFakeTimers({ toFake: ["Date"], now: new Date(moment) });

afterEach(() => vi.useRealTimers());

describe.each([
  ["00:30", "2026-12-31T19:00:00Z", "2027-01-01", "2026-12-31"],
  ["23:30", "2027-01-01T18:00:00Z", "2027-01-01", "2026-12-31"],
])("at %s in India", (_time, now, today, yesterday) => {
  test("posts and ads are 90 days with today", () => {
    setNow(now);
    expect(getSyncDays().to).toBe(today);
    expect(countDays(getSyncDays())).toBe(90);
  });

  test("follower range spans 30 days and ends yesterday", () => {
    setNow(now);
    expect(getFollowerDays().to).toBe(yesterday);
    expect(countDays(getFollowerDays())).toBe(30);
  });

  test("the sync range spans 90 days and ends yesterday", () => {
    setNow(now);
    expect(getBreakdownDays({}).to).toBe(yesterday);
    expect(countDays(getBreakdownDays({}))).toBe(90);
  });

  test("the chosen period of a Page is clamped to the last 90 days and to yesterday", () => {
    setNow(now);
    const all = getPageDays({});
    expect(all.to).toBe(yesterday);
    expect(getPageDays({ from: "2000-01-01", to: "2999-01-01" })).toEqual(all);
    expect(getPageDays({ from: "2026-12-10", to: "2026-12-12" })).toEqual({ from: "2026-12-10", to: "2026-12-12" });
    expect(getPageDays({ from: today, to: today })).toEqual({ from: yesterday, to: yesterday });
  });
});

test("a breakdown keeps a full range and falls back to the sync window otherwise", () => {
  expect(getBreakdownDays({ from: "2026-01-01", to: "2026-01-31" })).toEqual({ from: "2026-01-01", to: "2026-01-31" });
  const fallback = getBreakdownDays({});
  expect(fallback.from < fallback.to).toBe(true);
});

test("chunks a span into 28-day windows, oldest first", () => {
  expect(splitDays({ from: "2026-01-01", to: "2026-03-01" })).toEqual([
    { from: "2026-01-01", to: "2026-01-04" },
    { from: "2026-01-05", to: "2026-02-01" },
    { from: "2026-02-02", to: "2026-03-01" },
  ]);
  expect(splitDays({ from: "2026-03-01", to: "2026-03-01" })).toEqual([{ from: "2026-03-01", to: "2026-03-01" }]);
});

test("a day starts at midnight in India", () => {
  expect(startOfDay("2026-03-01") * 1000).toBe(Date.parse("2026-02-28T18:30:00Z"));
  const days = { from: "2026-03-01", to: "2026-03-02" };
  expect(isInDays("2026-02-28T18:29:59+0000", days)).toBe(false);
  expect(isInDays("2026-02-28T18:30:00+0000", days)).toBe(true);
  expect(isInDays("2026-03-02T18:29:59+0000", days)).toBe(true);
  expect(isInDays("2026-03-02T18:30:00+0000", days)).toBe(false);
  expect(isInDays(undefined, days)).toBe(false);
});
