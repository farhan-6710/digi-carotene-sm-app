import { describe, expect, test } from "vitest";

import { buildTodaysPosts, isPostOverdue } from "@/utils/dashboard/todaysPosts";

const NOON = new Date(2026, 11, 22, 12);
const post = (patch) => ({
  id: "p1",
  project_name: "Skin",
  post_title: "Reel",
  status: "scheduled",
  to_be_posted_date: "2026-12-22",
  to_be_posted_time: "9:55 AM",
  ...patch,
});
const rowOf = (patch) => buildTodaysPosts([post(patch)], NOON)[0];

describe("the schedule text of a post of today", () => {
  test("says how late it is once the planned time has passed", () => {
    expect(rowOf().scheduleLabel).toBe("Delayed 2h 5m · was due 9:55 AM");
    expect(rowOf({ to_be_posted_time: "12:00 PM" }).scheduleLabel).toBe("Delayed 1m · was due 12:00 PM");
    expect(rowOf({ to_be_posted_time: "3:00 PM" }).scheduleLabel).toBe("Due at 3:00 PM");
  });

  test("posted is no longer overdue and shows the planned time", () => {
    expect(rowOf({ status: "posted" }).scheduleLabel).toBe("To be posted at 9:55 AM");
    expect(isPostOverdue(post(), NOON)).toBe(true);
    expect(isPostOverdue(post({ status: "posted" }), NOON)).toBe(false);
  });

  test("another status keeps it overdue, and the post itself does not change", () => {
    const original = post({ status: "editing" });
    expect(buildTodaysPosts([original], NOON)[0].scheduleLabel).toBe("Delayed 2h 5m · was due 9:55 AM");
    expect(original).toEqual(post({ status: "editing" }));
  });

  test("a post without a time is due, never late", () => {
    expect(rowOf({ to_be_posted_time: " " }).scheduleLabel).toBe("Due at Time not set");
    expect(isPostOverdue(post({ to_be_posted_time: "" }), NOON)).toBe(false);
  });
});

test("a post is called after its project and its title, when it has one", () => {
  expect(rowOf().label).toBe("Skin - Reel");
  expect(rowOf({ post_title: "  " }).label).toBe("Skin");
  expect(rowOf({ project_name: undefined, post_title: null }).label).toBe("Unknown project");
});

test("the posts of today go by status, then overdue first, then by time, and those without a time last", () => {
  const rows = buildTodaysPosts(
    [
      post({ id: "posted", status: "posted", to_be_posted_time: "8:00 AM" }),
      post({ id: "no-time", to_be_posted_time: "" }),
      post({ id: "later", to_be_posted_time: "3:00 PM" }),
      post({ id: "late", to_be_posted_time: "11:00 AM" }),
      post({ id: "latest", to_be_posted_time: "9:00 AM" }),
      post({ id: "editing", status: "editing", to_be_posted_time: "6:00 PM" }),
    ],
    NOON,
  );
  expect(rows.map((row) => row.id)).toEqual(["editing", "latest", "late", "later", "no-time", "posted"]);
});
