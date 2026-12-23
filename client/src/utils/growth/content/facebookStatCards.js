import { Eye, FileText, Heart, MessageCircle, Share2, ThumbsUp, UserPlus, Users } from "lucide-react";

import { formatCompact } from "@/utils/growth/shared/formatters";

export function buildFacebookDashboardStatCards(account, analytics) {
  return [
    {
      id: "followers",
      icon: Users,
      label: "Page Followers",
      value: formatCompact(account.followers),
      description: "As of today",
    },
    {
      id: "impressions",
      icon: Eye,
      label: "Page Media Views",
      value: formatCompact(analytics.pageImpressions),
      description: "In selected range",
    },
    {
      id: "engagements",
      icon: Heart,
      label: "Post Engagements",
      value: formatCompact(analytics.pageEngagements),
      description: "In selected range",
    },
    {
      id: "fan-adds",
      icon: UserPlus,
      label: "New Follows",
      value: formatCompact(analytics.fanAdds),
      description:
        analytics.fanAdds > 0
          ? "In selected range"
          : "No new follows in selected range",
    },
  ];
}

export function buildFacebookContentStatCards(posts) {
  const count = posts.length;
  const likes = posts.reduce((sum, post) => sum + post.likes, 0);
  const comments = posts.reduce((sum, post) => sum + post.comments, 0);
  const shares = posts.reduce((sum, post) => sum + post.shares, 0);
  const description = `Across ${count} posts`;

  return [
    {
      id: "posts",
      icon: FileText,
      label: "Posts",
      value: formatCompact(count),
      description: "In selected range",
    },
    {
      id: "reactions",
      icon: ThumbsUp,
      label: "Reactions",
      value: formatCompact(likes),
      description,
    },
    {
      id: "comments",
      icon: MessageCircle,
      label: "Comments",
      value: formatCompact(comments),
      description,
    },
    {
      id: "shares",
      icon: Share2,
      label: "Shares",
      value: formatCompact(shares),
      description,
    },
  ];
}

export function buildFacebookContentTypeSplit(posts) {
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

export function buildFacebookEngagementByType(posts) {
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
