import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { buildMonthNumbers } from "@/utils/today/monthNumbers";

const ALL = { mode: "all" };
const THIS_MONTH = { mode: "period", period: "this_month" };
const post = (to_be_posted_date, status) => ({ to_be_posted_date, to_be_posted_time: "9:00 AM", status });
const LISTS = {
  teamMembers: [{}, {}, {}],
  clients: [{ is_active: true }, { is_active: false }],
  posts: [
    post("2026-11-30", "editing"),
    post("2026-12-01", "editing"),
    post("2026-12-02", "posted"),
    post("2026-12-31", "scheduled"),
  ],
};
const valuesOf = (lists, period = ALL) => buildMonthNumbers({ ...lists, period }).map((card) => card.value);

beforeEach(() => vi.useFakeTimers({ toFake: ["Date"], now: new Date(2026, 11, 22, 12) }));
afterEach(() => vi.useRealTimers());

describe("the number cards of the This month", () => {
  test("count all members, active clients, the posts of the period and those that are late", () => {
    expect(valuesOf(LISTS)).toEqual(["3", "1", "4", "2"]);
    expect(valuesOf(LISTS, THIS_MONTH)).toEqual(["3", "1", "3", "1"]);
  });

  test("show 0 for an empty list, but never for a list that did not load", () => {
    expect(valuesOf({ teamMembers: [], clients: [], posts: [] })).toEqual(["0", "0", "0", "0"]);
    expect(valuesOf({ ...LISTS, posts: undefined }, THIS_MONTH)).toEqual(["3", "1", "—", "—"]);
    expect(valuesOf({ posts: LISTS.posts })).toEqual(["—", "—", "4", "2"]);
  });

  test("name the period", () => {
    const [, , all, allDue] = buildMonthNumbers({ ...LISTS, period: ALL });
    expect(all).toMatchObject({ label: "All posts", description: "Planned at any time" });
    expect(allDue.description).toBe("Not posted at the planned time");

    const [, , month, monthDue] = buildMonthNumbers({ ...LISTS, period: THIS_MONTH });
    expect(month).toMatchObject({ label: "Posts", description: "Planned for this month" });
    expect(monthDue.description).toBe("Planned for this month, still not posted");
  });
});
