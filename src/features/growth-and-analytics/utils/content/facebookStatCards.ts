import { Eye, Heart, MessageCircle, Share2, TrendingUp, Users } from "lucide-react";

import type { OrganicAccount } from "@/features/growth-and-analytics/types/accounts";
import type { PostRow } from "@/features/growth-and-analytics/types/content";
import type { CategoryDatum, LabeledValue } from "@/features/growth-and-analytics/types/types";
import type { FacebookOrganicAnalytics } from "@/features/growth-and-analytics/utils/content/facebookOrganicMetrics";
import { formatCompact } from "@/features/growth-and-analytics/utils/shared/formatters";
import type { StatCardItem } from "@/shared/types/statsCards";

export function buildFacebookDashboardStatCards(
  account: OrganicAccount,
  analytics: FacebookOrganicAnalytics,
): StatCardItem[] {
  return [
    {
      id: "followers",
      label: "Page Followers",
      value: formatCompact(account.followers),
      description: "As of today",
      icon: Users,
    },
    {
      id: "impressions",
      label: "Page Media Views",
      value: formatCompact(analytics.pageImpressions),
      description: "In selected range",
      icon: Eye,
    },
    {
      id: "engagements",
      label: "Post Engagements",
      value: formatCompact(analytics.pageEngagements),
      description: "In selected range",
      icon: MessageCircle,
    },
    {
      id: "fan-adds",
      label: "New Follows",
      value: formatCompact(analytics.fanAdds),
      description:
        analytics.fanAdds > 0
          ? "In selected range"
          : "No new follows in selected range",
      icon: TrendingUp,
    },
  ];
}

export function buildFacebookContentStatCards(posts: PostRow[]): StatCardItem[] {
  const count = posts.length;
  const likes = posts.reduce((sum, post) => sum + post.likes, 0);
  const comments = posts.reduce((sum, post) => sum + post.comments, 0);
  const shares = posts.reduce((sum, post) => sum + post.shares, 0);
  const description = `Across ${count} posts`;

  return [
    {
      id: "posts",
      label: "Posts",
      value: formatCompact(count),
      description: "In selected range",
      icon: Eye,
    },
    {
      id: "reactions",
      label: "Reactions",
      value: formatCompact(likes),
      description,
      icon: Heart,
    },
    {
      id: "comments",
      label: "Comments",
      value: formatCompact(comments),
      description,
      icon: MessageCircle,
    },
    {
      id: "shares",
      label: "Shares",
      value: formatCompact(shares),
      description,
      icon: Share2,
    },
  ];
}

export function buildFacebookContentTypeSplit(posts: PostRow[]): CategoryDatum[] {
  if (posts.length === 0) return [];
  return [
    {
      key: "post",
      label: "Posts",
      value: posts.length,
      color: "var(--chart-3)",
    },
  ];
}

export function buildFacebookEngagementByType(posts: PostRow[]): LabeledValue[] {
  if (posts.length === 0) return [];
  const avg =
    posts.reduce((sum, post) => sum + post.engagementRate, 0) / posts.length;
  return [
    {
      label: "Posts",
      value: Number(avg.toFixed(1)),
    },
  ];
}
