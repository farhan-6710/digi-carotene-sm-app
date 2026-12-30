import { expect, test } from "vitest";

import { wasPostedLate } from "@/utils/posts/lateNote";

const post = (values) => ({
  status: "posted",
  to_be_posted_date: "2026-12-07",
  to_be_posted_time: "10:00 AM",
  posted_date: "2026-12-07",
  ...values,
});

test("a post is late when it went out after the planned time", () => {
  expect(wasPostedLate(post({ posted_time: "1:00 PM" }))).toBe(true);
});

test("a post is not late when it was early or is not out yet", () => {
  expect(wasPostedLate(post({ posted_time: "9:00 AM" }))).toBe(false);
  expect(wasPostedLate(post({ posted_date: null, posted_time: null }))).toBe(false);
});
