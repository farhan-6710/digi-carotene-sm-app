import { expect, test } from "vitest";

import { getAllDatesPosts } from "@/utils/posts/allDatesPosts";

const NOW = new Date(2026, 11, 23, 14, 0);
const post = (id, to_be_posted_date, status = "scheduled", to_be_posted_time = "10:00 AM") => ({
  id, to_be_posted_date, status, to_be_posted_time,
});
const POSTS = [
  post("this-morning", "2026-12-23"),
  post("tonight", "2026-12-23", "scheduled", "9:00 PM"),
  post("old", "2026-07-01"),
  post("posted", "2026-12-01", "posted"),
  post("changes-later", "2027-01-05", "changes_suggested"),
  post("changes-late", "2026-12-20", "changes_suggested"),
];
const ids = (show) => getAllDatesPosts(POSTS, show, NOW).map(({ id }) => id);

test("Late shows every post that is not posted at its planned time, the oldest first", () => {
  expect(ids("late")).toEqual(["old", "changes-late", "this-morning"]);
});

test("Changes shows the posts with suggested changes of all dates, the oldest first", () => {
  expect(ids("changes")).toEqual(["changes-late", "changes-later"]);
});
