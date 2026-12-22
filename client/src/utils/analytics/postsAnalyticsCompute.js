import {
  getMonthKey,
  getMonthsInRange,
  getRecentMonths,
} from "@/utils/analytics/analyticsDateUtils";
import {
  SOCIAL_PLATFORMS,
  statusLabels,
  statusOptions,
} from "@/constants/posts/postsManagement";

const STATUS_COLORS = {
  editing: "var(--status-editing)",
  sent_for_approval: "var(--status-sent-for-approval)",
  changes_suggested: "var(--status-changes-suggested)",
  approved: "var(--status-approved)",
  scheduled: "var(--status-scheduled)",
  posted: "var(--status-posted)",
};

export function buildStatusBreakdown(posts) {
  return statusOptions.map((status) => ({
    key: status,
    label: statusLabels[status],
    value: posts.filter((post) => post.status === status).length,
    color: STATUS_COLORS[status],
  }));
}

export function buildPlatformDistribution(posts) {
  return SOCIAL_PLATFORMS.map((platform) => ({
    label: platform,
    value: posts.filter((post) => post.socials?.includes(platform)).length,
  }))
    .filter((entry) => entry.value > 0)
    .sort((a, b) => b.value - a.value);
}

/** Posts per month and status: the months of the range, or the last 12 without one. */
export function buildMonthlyTrend(posts, range) {
  const months = range ? getMonthsInRange(range) : getRecentMonths(12);
  const buckets = new Map(
    months.map((month) => [
      month.key,
      { month: month.label, posted: 0, scheduled: 0, notPosted: 0 },
    ]),
  );

  for (const post of posts) {
    const bucket = buckets.get(getMonthKey(post.to_be_posted_date));
    if (!bucket) {
      continue;
    }

    if (post.status === "posted") {
      bucket.posted += 1;
    } else if (post.status === "scheduled") {
      bucket.scheduled += 1;
    } else {
      bucket.notPosted += 1;
    }
  }

  return months.map((month) => buckets.get(month.key));
}

/** The clients with the most posts; everything that is not posted is a backlog. */
export function buildPostsTopClients(posts, limit = 10) {
  const counts = new Map();

  for (const post of posts) {
    const name = post.client_name ?? "Unknown client";
    const entry = counts.get(name) ?? { name, posts: 0, posted: 0, backlogs: 0 };
    const isPosted = post.status === "posted";

    counts.set(name, {
      name,
      posts: entry.posts + 1,
      posted: entry.posted + (isPosted ? 1 : 0),
      backlogs: entry.backlogs + (isPosted ? 0 : 1),
    });
  }

  return [...counts.values()].sort((a, b) => b.posts - a.posts || a.name.localeCompare(b.name)).slice(0, limit);
}
