import { eachDayOfInterval, endOfMonth } from "date-fns";

import { serializeUrlDate } from "@/utils/shared/urlDateParams";

// A month of posts in one line: "62 posts · 40 posted · 5 days ahead without a post".
// Days ahead are today and later. postsByDate: from groupPostsByDate
export function getMonthSummary(year, month, postsByDate, now = new Date()) {
  const firstDay = new Date(year, month - 1, 1);
  const days = eachDayOfInterval({ start: firstDay, end: endOfMonth(firstDay) }).map(serializeUrlDate);
  const posts = days.flatMap((day) => postsByDate[day] ?? []);
  const postedCount = posts.filter((post) => post.status === "posted").length;
  const emptyCount = days.filter((day) => day >= serializeUrlDate(now) && !postsByDate[day]).length;

  const parts = [posts.length === 1 ? "1 post" : `${posts.length} posts`, `${postedCount} posted`];
  if (emptyCount > 0) parts.push(`${emptyCount} ${emptyCount === 1 ? "day" : "days"} ahead without a post`);
  return parts.join(" · ");
}
