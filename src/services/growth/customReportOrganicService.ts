import type { OrganicAccount } from "@/features/growth-and-analytics/types/accounts";
import type {
  CustomReportAccountSection,
  CustomReportSectionStat,
} from "@/features/growth-and-analytics/types/customReport";
import { sumPostInteractionTotals } from "@/features/growth-and-analytics/utils/content/instagramPostMetrics";
import {
  pushStat,
  topPostsFromMetrics,
} from "@/features/growth-and-analytics/utils/reports/customReportStats";
import { formatCompact } from "@/features/growth-and-analytics/utils/shared/formatters";
import { organicPlatformLabel } from "@/features/growth-and-analytics/utils/shared/platformConfig";
import { fetchDailyFollowersForProfile } from "@/services/growth/instagramDailyFollowersService";
import { fetchInstagramProfileByOrganicAccountId } from "@/services/growth/instagramProfilesService";
import { fetchPastPostsForProfile } from "@/services/growth/pastPostsMetricsService";

export async function buildOrganicSection(
  account: OrganicAccount,
  from: string,
  to: string,
): Promise<CustomReportAccountSection> {
  const stats: CustomReportSectionStat[] = [];
  let topPosts: CustomReportAccountSection["topPosts"] = [];
  let note: string | undefined;

  if (account.platform === "facebook") {
    pushStat(stats, "Page followers", formatCompact(account.followers));
    note =
      "Facebook post history is live Graph only — use Content Performance for live Facebook posts.";
    return {
      accountId: account.id,
      accountName: account.accountName,
      platformLabel: organicPlatformLabel(account.platform),
      kind: "organic",
      stats,
      topPosts,
      note,
    };
  }

  const profile = await fetchInstagramProfileByOrganicAccountId(account.id);
  if (!profile) {
    return {
      accountId: account.id,
      accountName: account.accountName,
      platformLabel: organicPlatformLabel(account.platform),
      kind: "organic",
      stats: [{ label: "Followers", value: formatCompact(account.followers) }],
      topPosts: [],
      note: "Instagram profile not linked yet.",
    };
  }

  // Same APIs + date filter as Content Performance / Dashboard.
  const [days, posts] = await Promise.all([
    fetchDailyFollowersForProfile(profile.id, { from, to }),
    fetchPastPostsForProfile(profile.id, { from, to }),
  ]);

  const gained = days.reduce((sum, row) => sum + row.gained, 0);
  pushStat(stats, "Followers gained", formatCompact(gained));
  pushStat(
    stats,
    "Current followers",
    formatCompact(profile.followersCount || account.followers),
  );

  const reach = posts.reduce((sum, post) => sum + post.reach, 0);
  const interactions = sumPostInteractionTotals(posts);

  pushStat(stats, "Posts in range", formatCompact(posts.length));
  pushStat(stats, "Reach", formatCompact(reach));
  pushStat(stats, "Views", formatCompact(interactions.views));
  pushStat(stats, "Likes", formatCompact(interactions.likes));
  pushStat(stats, "Comments", formatCompact(interactions.comments));
  pushStat(stats, "Saves", formatCompact(interactions.saves));
  pushStat(stats, "Shares", formatCompact(interactions.shares));
  pushStat(stats, "Reposts", formatCompact(interactions.reposts));

  topPosts = topPostsFromMetrics(posts);
  if (posts.length === 0) {
    note =
      "No posts published in this date range (same filter as Content Performance). Try This month or Last 3 months.";
  }

  return {
    accountId: account.id,
    accountName: account.accountName,
    platformLabel: organicPlatformLabel(account.platform),
    kind: "organic",
    stats,
    topPosts,
    note,
  };
}
