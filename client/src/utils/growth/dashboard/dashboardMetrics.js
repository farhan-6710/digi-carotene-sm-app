import { Eye, MessageCircle, TrendingUp, Users } from "lucide-react";

import { sumPostInteractionTotals } from "@/utils/growth/content/instagramPostMetrics";
import { formatCompact, monthLabel } from "@/utils/growth/shared/formatters";

// The four number cards of the Instagram overview
export function buildDashboardStatCards(posts, followers, followersGained) {
  const { likes, comments, saves, shares, reposts, views } = sumPostInteractionTotals(posts);
  const totalReach = posts.reduce((sum, post) => sum + post.reach, 0);
  const totalEngagement = likes + comments + saves + shares + reposts;
  const interactionDescription = [
    `${formatCompact(likes)} likes`,
    `${formatCompact(comments)} comments`,
    `${formatCompact(saves)} saves`,
    `${formatCompact(shares)} shares`,
    `${formatCompact(reposts)} reposts`,
    `${formatCompact(views)} views`,
  ].join(" · ");

  const interactionTooltip = [
    `Likes: ${formatCompact(likes)}`,
    `Comments: ${formatCompact(comments)}`,
    `Saves: ${formatCompact(saves)}`,
    `Shares: ${formatCompact(shares)}`,
    `Reposts: ${formatCompact(reposts)}`,
    `Views: ${formatCompact(views)}`,
    `Total interactions: ${formatCompact(totalEngagement)}`,
  ].join("\n");

  return [
    {
      id: "followers",
      label: "Current Followers",
      value: formatCompact(followers),
      description: "As of today",
      icon: Users,
    },
    {
      id: "engagement",
      label: "Posts Interactions",
      value: formatCompact(totalEngagement),
      description: interactionDescription,
      descriptionTooltip: interactionTooltip,
      icon: MessageCircle,
    },
    {
      id: "reach",
      label: "Posts Reach",
      value: formatCompact(totalReach),
      description: "In selected range",
      icon: Eye,
    },
    {
      id: "growth",
      label: "Followers Gained",
      value: formatCompact(followersGained),
      description:
        followersGained > 0 ? "In selected range" : "No follower gain in selected range",
      icon: TrendingUp,
    },
  ];
}

// One number of the posts, added up per month. Views are stored as impressions
export function buildPostsDataTrend(rows, metric) {
  const column = metric === "views" ? "impressions" : metric;
  const months = [...new Set(rows.map((row) => row.date.slice(0, 7)))].sort();

  return months.map((month) => ({
    label: monthLabel(`${month}-01`),
    value: rows.filter((row) => row.date.startsWith(month)).reduce((sum, row) => sum + row[column], 0),
  }));
}
