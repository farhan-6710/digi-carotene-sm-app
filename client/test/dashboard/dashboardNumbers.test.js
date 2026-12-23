import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { buildDashboardNumbers } from "@/utils/dashboard/dashboardNumbers";

const ALL = { mode: "all" };
const THIS_MONTH = { mode: "period", period: "this_month" };
const post = (to_be_posted_date, status) => ({ to_be_posted_date, to_be_posted_time: "9:00 AM", status });
const LISTS = {
  teamMembers: [{}, {}, {}],
  clients: [{ is_active: true }, { is_active: false }],
  leadCounts: { new_today: 0, overdue: 7 },
  posts: [
    post("2026-11-30", "editing"),
    post("2026-12-01", "editing"),
    post("2026-12-02", "posted"),
    post("2026-12-31", "scheduled"),
  ],
};
const cardsOf = (lists, period) => {
  const { people, posts, leads } = buildDashboardNumbers({ ...lists, period });
  return [...people, ...posts, ...leads];
};
const valuesOf = (lists, period = ALL) => cardsOf(lists, period).map((card) => card.value);

beforeEach(() => vi.useFakeTimers({ toFake: ["Date"], now: new Date(2026, 11, 22, 12) }));
afterEach(() => vi.useRealTimers());

describe("the number cards of This month", () => {
  test("count all members, active clients, the posts of the period and those that are late, and the leads", () => {
    expect(valuesOf(LISTS)).toEqual(["3", "1", "4", "2", "0", "7"]);
    expect(valuesOf(LISTS, THIS_MONTH)).toEqual(["3", "1", "3", "1", "0", "7"]);
  });

  test("show 0 for an empty list, but never for a list that did not load", () => {
    expect(valuesOf({ teamMembers: [], clients: [], posts: [] })).toEqual(["0", "0", "0", "0", "—", "—"]);
    expect(valuesOf({ ...LISTS, posts: undefined }, THIS_MONTH)).toEqual(["3", "1", "—", "—", "0", "7"]);
    expect(valuesOf({ posts: LISTS.posts })).toEqual(["—", "—", "4", "2", "—", "—"]);
  });

  test("name the period", () => {
    const [, , all, allDue] = cardsOf(LISTS, ALL);
    expect(all).toMatchObject({ label: "All posts", description: "Planned at any time" });
    expect(allDue.description).toBe("Still not posted");

    const [, , month, monthDue] = cardsOf(LISTS, THIS_MONTH);
    expect(month).toMatchObject({ label: "Posts", description: "Planned for this month" });
    expect(monthDue.description).toBe("Of this month, not posted");
  });
});
