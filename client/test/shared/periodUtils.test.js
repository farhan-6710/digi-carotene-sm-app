import { describe, expect, test } from "vitest";

import { formatPeriod, getPeriodRange, isSamePreset } from "@/utils/shared/periodUtils";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";

const JAN_31 = new Date(2027, 0, 31, 15);
const days = (period) => {
  const range = getPeriodRange(period, JAN_31);
  return range && [serializeUrlDate(range.from), serializeUrlDate(range.to)];
};

describe("the days of a period", () => {
  test("are not limited for All", () => {
    expect(days({ mode: "all" })).toBeNull();
  });

  test("are whole months for the quick choices, also over new year", () => {
    expect(days({ mode: "period", period: "this_month" })).toEqual(["2027-01-01", "2027-01-31"]);
    expect(days({ mode: "period", period: "last_month" })).toEqual(["2026-12-01", "2026-12-31"]);
    expect(days({ mode: "period", period: "last_3_months" })).toEqual(["2026-11-01", "2027-01-31"]);
  });

  test("are the whole chosen month, in a leap year too", () => {
    expect(days({ mode: "month", year: 2028, month: 2 })).toEqual(["2028-02-01", "2028-02-29"]);
  });

  test("include the whole last day of own dates", () => {
    const { from, to } = getPeriodRange({ mode: "range", from: JAN_31, to: JAN_31 });
    expect(from.getHours()).toBe(0);
    expect(to.getHours()).toBe(23);
  });
});

describe("the text of a period", () => {
  test("names the quick choice or the month", () => {
    expect(formatPeriod({ mode: "all" })).toBe("All");
    expect(formatPeriod({ mode: "period", period: "last_month" })).toBe("Last month");
    expect(formatPeriod({ mode: "month", year: 2026, month: 12 })).toBe("December 2026");
  });

  test("shows both dates, or one for a single day", () => {
    const from = new Date(2026, 11, 1);
    expect(formatPeriod({ mode: "range", from, to: new Date(2026, 11, 7) })).toBe("Dec 1, 2026 – Dec 7, 2026");
    expect(formatPeriod({ mode: "range", from, to: from })).toBe("Dec 1, 2026");
  });
});

test("only a quick choice is marked as chosen, and nothing without a period", () => {
  const lastMonth = { mode: "period", period: "last_month" };
  expect(isSamePreset(lastMonth, lastMonth)).toBe(true);
  expect(isSamePreset(lastMonth, { mode: "period", period: "this_month" })).toBe(false);
  expect(isSamePreset({ mode: "all" }, null)).toBe(false);
});
