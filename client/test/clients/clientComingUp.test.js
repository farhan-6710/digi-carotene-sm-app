import { expect, test } from "vitest";

import { getComingUp } from "@/utils/clients/clientComingUp";

const today = "2026-12-23";
const posts = [
  { id: "late", status: "scheduled", to_be_posted_date: "2026-12-22" },
  { id: "done", status: "posted", to_be_posted_date: "2026-12-24" },
  { id: "today", status: "editing", to_be_posted_date: "2026-12-23" },
  { id: "later", status: "approved", to_be_posted_date: "2026-12-30" },
  { id: "undated", status: "editing", to_be_posted_date: null },
];
const plans = [
  { id: "past", shoot_date: "2026-12-01" },
  { id: "shoot", shoot_date: "2026-12-26" },
];

test("posts that are not posted and shoots stand together by date, from today on", () => {
  expect(getComingUp(posts, plans, today).map((item) => item.id)).toEqual(["today", "shoot", "later"]);
});
