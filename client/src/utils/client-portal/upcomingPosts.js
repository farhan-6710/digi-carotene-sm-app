import { comparePostTimes } from "@/utils/posts/postTimeUtils";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";

const MAX_UPCOMING_POSTS = 5;

// The next posts that are not posted yet, from today by the clock of the user, earliest first
export function getUpcomingPosts(posts) {
  const today = serializeUrlDate(new Date());

  return posts
    .filter((post) => post.status !== "posted" && post.to_be_posted_date >= today)
    .sort(
      (a, b) =>
        a.to_be_posted_date.localeCompare(b.to_be_posted_date) ||
        comparePostTimes(a.to_be_posted_time ?? "", b.to_be_posted_time ?? ""),
    )
    .slice(0, MAX_UPCOMING_POSTS);
}
