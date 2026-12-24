import { describe, expect, test } from "vitest";

import { formatShortDays, getDaysBefore } from "@/utils/dashboard/numbersPeriod";
import { getPeriodRange } from "@/utils/shared/periodUtils";

const NOW = new Date(2026, 11, 23, 14, 0);
const before = (period, now = NOW) => {
  const days = getDaysBefore(getPeriodRange(period, now), now);
  return days && formatShortDays(days);
};

describe("the days a period is compared with", () => {
  test("a month that still runs: the same days of the month before, also when that one is shorter", () => {
    expect(before({ mode: "period", period: "this_month" })).toBe("Nov 1 – Nov 23");
    expect(before({ mode: "period", period: "this_month" }, new Date(2026, 2, 31, 14))).toBe("Feb 1 – Feb 28");
  });

  test("several months: as many months before", () => {
    expect(before({ mode: "period", period: "last_month" })).toBe("Oct 1 – Oct 31");
    expect(before({ mode: "period", period: "last_3_months" })).toBe("Jul 1 – Sep 23");
  });

  test("other days: as many days before them", () => {
    expect(before({ mode: "range", from: new Date(2026, 11, 8), to: new Date(2026, 11, 14) })).toBe("Dec 1 – Dec 7");
    expect(before({ mode: "range", from: new Date(2026, 11, 23), to: new Date(2026, 11, 23) })).toBe("Dec 22");
  });

  test("nothing for All and for a period that has not begun", () => {
    expect(before({ mode: "all" })).toBeNull();
    expect(before({ mode: "month", year: 2027, month: 1 })).toBeNull();
  });
});
