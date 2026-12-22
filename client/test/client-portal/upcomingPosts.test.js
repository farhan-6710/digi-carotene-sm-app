import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { getUpcomingPosts } from "@/utils/client-portal/upcomingPosts";

const post = (id, to_be_posted_date, to_be_posted_time = "10:00 AM", status = "scheduled") => ({
  id,
  to_be_posted_date,
  to_be_posted_time,
  status,
});
const idsOf = (posts) => getUpcomingPosts(posts).map(({ id }) => id);

// 3 o'clock at night in India on 22 December. In UTC it is still 21 December
beforeEach(() => {
  vi.stubEnv("TZ", "Asia/Kolkata");
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-21T21:30:00Z") });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

describe("the upcoming posts of a client", () => {
  test("start today by the clock of the user, not by UTC", () => {
    expect(idsOf([post("yesterday", "2026-12-21"), post("today", "2026-12-22")])).toEqual(["today"]);
  });

  test("leave out what is already posted", () => {
    const posted = post("posted", "2026-12-23", "10:00 AM", "posted");
    expect(idsOf([posted, post("scheduled", "2026-12-23")])).toEqual(["scheduled"]);
  });

  test("are in order of day and then time, with 10 in the morning before 1 in the afternoon", () => {
    const posts = [
      post("next day", "2026-12-24"),
      post("evening", "2026-12-23", "7:00 PM"),
      post("afternoon", "2026-12-23", "1:00 PM"),
      post("morning", "2026-12-23", "10:00 AM"),
    ];
    expect(idsOf(posts)).toEqual(["morning", "afternoon", "evening", "next day"]);
    expect(posts[0].id).toBe("next day");
  });

  test("are at most five, and a post without a time is no problem", () => {
    const posts = [1, 2, 3, 4, 5, 6].map((day) => post(day, `2026-12-2${day + 2}`, null));
    expect(idsOf(posts)).toEqual([1, 2, 3, 4, 5]);
  });
});
