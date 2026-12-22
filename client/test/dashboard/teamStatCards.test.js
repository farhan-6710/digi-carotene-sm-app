import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { buildTeamStatCards } from "@/utils/dashboard/teamStatCards";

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
const valuesOf = (lists, filter = ALL) => buildTeamStatCards({ ...lists, filter }).map((card) => card.value);

beforeEach(() => vi.useFakeTimers({ toFake: ["Date"], now: new Date(2026, 11, 22, 12) }));
afterEach(() => vi.useRealTimers());

describe("the number cards of the team dashboard", () => {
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
    const [, , all, allDue] = buildTeamStatCards({ ...LISTS, filter: ALL });
    expect(all).toMatchObject({ label: "Total Posts", description: "All content pieces" });
    expect(allDue.description).toBe("Past due and still unpublished");

    const [, , month, monthDue] = buildTeamStatCards({ ...LISTS, filter: THIS_MONTH });
    expect(month).toMatchObject({ label: "Posts", description: "Content pieces in this month" });
    expect(monthDue.description).toBe("Past due in this month, still unpublished");
  });
});
