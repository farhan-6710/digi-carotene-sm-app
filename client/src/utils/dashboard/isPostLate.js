import { parseDateTime } from "@/utils/posts/postDelayUtils";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";

// True when the planned time has passed and the post is still not posted.
// Without a time, a post is late from the next day
export function isPostLate(post, now = new Date()) {
  if (post.status === "posted") return false;
  if (post.to_be_posted_date < serializeUrlDate(now)) return true;
  const plannedTime = parseDateTime(post.to_be_posted_date, post.to_be_posted_time ?? "");
  return plannedTime !== null && plannedTime <= now;
}
