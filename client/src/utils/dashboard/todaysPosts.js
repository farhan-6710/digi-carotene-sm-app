import { parseDateTime } from "@/utils/posts/postDelayUtils";

const STATUS_ORDER = {
  editing: 0,
  sent_for_approval: 1,
  changes_suggested: 2,
  approved: 3,
  scheduled: 4,
  posted: 5,
};

const getPlannedTime = (post) => parseDateTime(post.to_be_posted_date, post.to_be_posted_time);

// True when the planned time has passed and the post is still not posted
export function isPostOverdue(post, now = new Date()) {
  const plannedTime = getPlannedTime(post);
  return post.status !== "posted" && plannedTime !== null && plannedTime <= now;
}

// "2d 3h", "2h 5m" or "5m", at least one minute
function formatDelay(delayMs) {
  const minutes = Math.max(1, Math.floor(delayMs / 60_000));
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return hours % 24 > 0 ? `${days}d ${hours % 24}h` : `${days}d`;
  if (hours > 0) return minutes % 60 > 0 ? `${hours}h ${minutes % 60}m` : `${hours}h`;
  return `${minutes}m`;
}

function buildScheduleLabel(post, now) {
  const time = post.to_be_posted_time.trim() || "Time not set";
  if (post.status === "posted") return `To be posted at ${time}`;
  if (!isPostOverdue(post, now)) return `Due at ${time}`;
  return `Delayed ${formatDelay(now - getPlannedTime(post))} · was due ${time}`;
}

function buildLabel(post) {
  const projectName = post.project_name ?? "Unknown project";
  const title = post.post_title?.trim();
  return title ? `${projectName} - ${title}` : projectName;
}

// The rows of "Today's to be posted": by status, then overdue first, then by time. Posts without a time come last
export function buildTodaysPosts(posts, now = new Date()) {
  const timeOf = (post) => getPlannedTime(post)?.getTime() ?? Number.MAX_SAFE_INTEGER;

  return [...posts]
    .sort(
      (a, b) =>
        STATUS_ORDER[a.status] - STATUS_ORDER[b.status] ||
        Number(isPostOverdue(b, now)) - Number(isPostOverdue(a, now)) ||
        timeOf(a) - timeOf(b),
    )
    .map((post) => ({
      id: post.id,
      label: buildLabel(post),
      status: post.status,
      scheduleLabel: buildScheduleLabel(post, now),
    }));
}
