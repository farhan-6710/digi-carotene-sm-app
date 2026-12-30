import { daysFromToday, lateText } from "@/utils/dashboard/dayText";
import { isPostLate } from "@/utils/dashboard/isPostLate";
import { parseDateTime } from "@/utils/posts/postDelayUtils";
import { keepTimeTogether } from "@/utils/shared/keepTimeTogether";

// How late a post is that should be out: "Late since 10:00 AM" today, else "3 days late". Null when it is not late
export function getLateNote(post, now = new Date()) {
  if (!isPostLate(post, now)) return null;
  const days = -daysFromToday(post.to_be_posted_date, now);
  if (days === 0) return keepTimeTogether(lateText(post.to_be_posted_date, post.to_be_posted_time, now));
  return days === 1 ? "1 day late" : `${days} days late`;
}

// True for a posted post that went out after its planned time
export function wasPostedLate(post) {
  if (post.status !== "posted" || !post.posted_date || !post.posted_time) return false;
  const planned = parseDateTime(post.to_be_posted_date, post.to_be_posted_time ?? "");
  const posted = parseDateTime(post.posted_date, post.posted_time);
  return Boolean(planned && posted) && posted > planned;
}
