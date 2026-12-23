import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { buildClientStatCards } from "@/utils/client-portal/clientStatCards";

const LISTS = {
  posts: ["scheduled", "posted", "posted", "editing", "sent_for_approval", "approved"].map((status) => ({ status })),
  smProjects: [{}],
  devProjects: [{}, {}],
  otherProjects: [],
  plans: [{}, {}, {}],
  bookings: [
    { status: "booked", shoot_date: "2026-12-30", start_time: "10:00" },
    { status: "cancelled", shoot_date: "2026-12-30", start_time: "12:00" },
    { status: "booked", shoot_date: "2026-12-01", start_time: "10:00" },
  ],
};
const valuesOf = (lists) =>
  Object.fromEntries(buildClientStatCards(lists).map((card) => [card.label, card.value]));

beforeEach(() => vi.useFakeTimers({ toFake: ["Date"], now: new Date(2026, 11, 22, 12) }));
afterEach(() => vi.useRealTimers());

describe("the number cards of a client", () => {
  test("count the posts by status, all three kinds of projects, the plans and the coming shoots", () => {
    expect(valuesOf(LISTS)).toEqual({
      "Total posts": "6",
      Scheduled: "1",
      Posted: "2",
      Editing: "1",
      "Awaiting approval": "1",
      Projects: "3",
      "Production plans": "3",
      "Upcoming shoots": "1",
    });
  });

  test("show 0 for an empty list, but never for a list that did not load", () => {
    const empty = { posts: [], smProjects: [], devProjects: [], otherProjects: [], plans: [], bookings: [] };
    expect(new Set(Object.values(valuesOf(empty)))).toEqual(new Set(["0"]));
    expect(new Set(Object.values(valuesOf({})))).toEqual(new Set(["—"]));
    expect(valuesOf({ ...LISTS, posts: undefined })).toMatchObject({ "Total posts": "—", Editing: "—", Projects: "3" });
  });

  test("have no projects number when one of the three kinds did not load", () => {
    expect(valuesOf({ ...LISTS, devProjects: undefined }).Projects).toBe("—");
  });
});
