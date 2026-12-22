import { parseDateTime } from "@/features/posts-management/utils/postDelayUtils";

export function isPassedPostingTime(dateStr, timeStr, now = new Date()) {
  const postingAt = parseDateTime(dateStr, timeStr);
  if (!postingAt) {
    return false;
  }

  return postingAt.getTime() < now.getTime();
}
