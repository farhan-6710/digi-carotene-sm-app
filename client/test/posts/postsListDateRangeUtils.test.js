import { expect, test } from "vitest";

import { isPostsListDayInRange } from "@/utils/posts/postsListDateRangeUtils";

test("the list shows the first and the last day of the dates, and every day without them", () => {
  const range = { from: new Date(2026, 11, 1), to: new Date(2026, 11, 7) };
  expect(isPostsListDayInRange(2026, 12, 1, range)).toBe(true);
  expect(isPostsListDayInRange(2026, 12, 7, range)).toBe(true);
  expect(isPostsListDayInRange(2026, 12, 8, range)).toBe(false);
  expect(isPostsListDayInRange(2026, 12, 8, undefined)).toBe(true);
});
