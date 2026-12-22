import { expect, test } from "vitest";

import { groupPostsByDate } from "@/utils/posts/groupPostsByDate";

test("posts are grouped by day, and in order of time instead of text", () => {
  const post = (to_be_posted_date, to_be_posted_time) => ({ to_be_posted_date, to_be_posted_time });
  const byDate = groupPostsByDate([post("2026-01-05", "1:00 PM"), post("2026-01-06", "10:00 AM"), post("2026-01-05", "10:30 AM")]);
  expect(Object.keys(byDate).sort()).toEqual(["2026-01-05", "2026-01-06"]);
  expect(byDate["2026-01-05"].map((entry) => entry.to_be_posted_time)).toEqual(["10:30 AM", "1:00 PM"]);
});
