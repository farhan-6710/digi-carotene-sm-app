import { describe, expect, test } from "vitest";

import { describePosts, formatShortDays, getDaysBefore } from "@/utils/dashboard/numbersPeriod";
import { getPeriodRange } from "@/utils/shared/periods";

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

describe("the line below the posts of this month", () => {
  const post = (to_be_posted_date, status = "scheduled") => ({ to_be_posted_date, status });

  test("counts the overdue posts of earlier months, without those of this month and posted ones", () => {
    const posts = [post("2026-10-05"), post("2026-11-30"), post("2026-11-30", "posted"), post("2026-12-01"), post("2026-12-22")];
    expect(describePosts(posts, [], NOW)).toBe("2 overdue from earlier months");
  });

  test("says how many the month before had when nothing older is late", () => {
    expect(describePosts([post("2026-12-01")], [post("2026-11-02", "posted")], NOW)).toBe("November had 1");
  });
});
