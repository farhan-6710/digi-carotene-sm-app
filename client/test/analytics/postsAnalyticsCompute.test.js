import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { readAnalyticsTab } from "@/constants/analytics/analyticsTabs";
import { buildClientBreakdowns } from "@/utils/analytics/clientsAnalyticsCompute";
import { buildYearActivity } from "@/utils/analytics/contributionGrid";
import { buildMonthlyTrend, buildPostsTopClients } from "@/utils/analytics/postsAnalyticsCompute";

const post = (to_be_posted_date, status = "posted") => ({ to_be_posted_date, status });

beforeEach(() => vi.useFakeTimers({ toFake: ["Date"], now: new Date(2026, 11, 31, 12) }));
afterEach(() => vi.useRealTimers());

test("a tab that is missing or unknown in the address becomes the first one", () => {
  expect(readAnalyticsTab("agency")).toBe("agency");
  expect(readAnalyticsTab(null)).toBe("posts");
  expect(readAnalyticsTab("nope")).toBe("posts");
});

describe("the publishing trend", () => {
  test("shows the last 12 months without a period, and leaves out older posts", () => {
    const trend = buildMonthlyTrend([post("2025-12-31"), post("2026-01-01"), post("2026-12-01", "approved")], null);
    expect(trend.map((entry) => entry.month).join(" ")).toBe("Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec");
    expect(trend[0]).toEqual({ month: "Jan", posted: 1, scheduled: 0, notPosted: 0 });
    expect(trend[11].notPosted).toBe(1);
  });

  test("shows the months of the period, over the end of a year too", () => {
    const range = { from: new Date(2026, 11, 5), to: new Date(2027, 0, 5) };
    const trend = buildMonthlyTrend([post("2027-01-02", "scheduled")], range);
    expect(trend).toEqual([
      { month: "Dec 2026", posted: 0, scheduled: 0, notPosted: 0 },
      { month: "Jan 2027", posted: 0, scheduled: 1, notPosted: 0 },
    ]);
  });
});

test("clients are grouped by name, also without one, and ties are sorted by name", () => {
  const posts = [
    { client_name: "Beta", status: "posted" },
    { client_name: undefined, status: "editing" },
    { client_name: "Acme", status: "scheduled" },
    { client_name: "Beta", status: "approved" },
  ];
  expect(buildPostsTopClients(posts)).toEqual([
    { name: "Beta", posts: 2, posted: 1, backlogs: 1 },
    { name: "Acme", posts: 1, posted: 0, backlogs: 1 },
    { name: "Unknown client", posts: 1, posted: 0, backlogs: 1 },
  ]);
  expect(buildPostsTopClients(posts, 1)).toHaveLength(1);
  expect(buildClientBreakdowns(posts, []).map((row) => row.name)).toEqual(["Beta", "Acme", "Unknown client"]);
});

test("the activity graph counts posted posts by the day they were posted, this year only", () => {
  const { year, weeks, monthLabels } = buildYearActivity([
    { status: "posted", posted_date: "2026-03-10" },
    { status: "posted", posted_date: "2026-03-10" },
    { status: "scheduled", posted_date: "2026-03-10" },
    { status: "posted", posted_date: "2025-12-31" },
  ]);
  const days = weeks.flatMap((week) => week.days).filter(Boolean);
  expect(year).toBe(2026);
  expect(monthLabels).toHaveLength(12);
  expect(days).toHaveLength(365);
  expect(days.filter((day) => day.completedCount > 0)).toEqual([
    { date: "2026-03-10", completedCount: 2, level: 1, isFuture: false },
  ]);
});
