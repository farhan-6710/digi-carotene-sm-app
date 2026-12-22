import {
  countFollowers,
  sumFollowersGained,
  sumPostInteractionTotals,
} from "@/utils/growth/content/instagramPostMetrics";
import { topPostsFromMetrics } from "@/utils/growth/reports/customReportStats";
import { formatCompact } from "@/utils/growth/shared/formatters";
import { organicPlatformLabel } from "@/utils/growth/shared/platformConfig";

const FACEBOOK_NOTE = "Facebook post history is live Graph only — use Content Performance for live Facebook posts.";
const NO_PROFILE_NOTE = "Instagram profile not linked yet.";
const NO_POSTS_NOTE =
  "No posts published in this date range (same filter as Content Performance). Try This month or Last 3 months.";

// The part of the report about one account whose posts are not stored: only its followers
export function buildFollowersSection(account) {
  const isFacebook = account.platform === "facebook";
  return {
    accountId: account.id,
    accountName: account.account_name,
    platformLabel: organicPlatformLabel(account.platform),
    kind: "organic",
    stats: [{ label: isFacebook ? "Page followers" : "Followers", value: formatCompact(account.followers) }],
    topPosts: [],
    note: isFacebook ? FACEBOOK_NOTE : NO_PROFILE_NOTE,
  };
}

// The part of the report about one Instagram account. The numbers are those of Content Performance and the Overview
export function buildInstagramSection(account, profile, posts, followerDays) {
  const totals = sumPostInteractionTotals(posts);
  const reach = posts.reduce((sum, post) => sum + post.reach, 0);

  return {
    accountId: account.id,
    accountName: account.account_name,
    platformLabel: organicPlatformLabel(account.platform),
    kind: "organic",
    stats: [
      { label: "Followers gained", value: formatCompact(sumFollowersGained(followerDays)) },
      { label: "Current followers", value: formatCompact(countFollowers(account, profile)) },
      { label: "Posts in range", value: formatCompact(posts.length) },
      { label: "Reach", value: formatCompact(reach) },
      { label: "Views", value: formatCompact(totals.views) },
      { label: "Likes", value: formatCompact(totals.likes) },
      { label: "Comments", value: formatCompact(totals.comments) },
      { label: "Saves", value: formatCompact(totals.saves) },
      { label: "Shares", value: formatCompact(totals.shares) },
      { label: "Reposts", value: formatCompact(totals.reposts) },
    ],
    topPosts: topPostsFromMetrics(posts),
    note: posts.length === 0 ? NO_POSTS_NOTE : undefined,
  };
}
