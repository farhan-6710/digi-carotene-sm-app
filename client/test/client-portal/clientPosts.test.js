import { describe, expect, test } from "vitest";

import { countPostedThisMonth, getPostDay, groupClientPosts } from "@/utils/client-portal/clientPosts";

const NOW = new Date(2026, 11, 22, 3);
const post = (id, to_be_posted_date, more) => ({
  id, to_be_posted_date, to_be_posted_time: "10:00 AM", status: "scheduled", posted_date: null, posted_time: null, ...more,
});
const idsOf = (posts) => posts.map(({ id }) => id);

describe("the posts of a client", () => {
  test("coming up starts today, leaves out what is posted, and goes by day and then time", () => {
    const posts = [
      post("next day", "2026-12-24"),
      post("afternoon", "2026-12-23", { to_be_posted_time: "1:00 PM" }),
      post("morning", "2026-12-23"),
      post("yesterday", "2026-12-21"),
      post("today", "2026-12-22", { to_be_posted_time: null }),
      post("posted", "2026-12-23", { status: "posted" }),
    ];
    expect(idsOf(groupClientPosts(posts, NOW).coming)).toEqual(["today", "morning", "afternoon", "next day"]);
    expect(posts[0].id).toBe("next day");
  });

  test("a planned day that passed without a post is only in the list of all", () => {
    const groups = groupClientPosts([post("passed", "2026-12-20")], NOW);
    expect([groups.coming.length, groups.posted.length, groups.all.length]).toEqual([0, 0, 1]);
  });

  test("posted ones start with the newest, by the day they went out", () => {
    const early = post("planned later", "2026-12-20", { status: "posted", posted_date: "2026-12-10", posted_time: "9:00 AM" });
    const late = post("planned first", "2026-12-12", { status: "posted" });
    expect(getPostDay(early)).toBe("2026-12-10");
    expect(idsOf(groupClientPosts([early, late], NOW).posted)).toEqual(["planned first", "planned later"]);
  });

  test("posted this month counts only this month of this year", () => {
    const days = ["2026-12-01", "2026-12-22", "2026-11-30", "2025-12-10"];
    expect(countPostedThisMonth(days.map((day) => post(day, day, { status: "posted" })), NOW)).toBe(2);
  });
});
