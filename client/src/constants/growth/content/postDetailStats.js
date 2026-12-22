import { calcPostEngagementRate } from "@/utils/growth/content/instagramPostMetrics";
import { formatCompact, formatPercent } from "@/utils/growth/shared/formatters";

// The number tiles on the page of one post
export const growthPostDetailStatItems = [
  { label: "Reach", getValue: (post) => formatCompact(post.reach) },
  { label: "Views", getValue: (post) => formatCompact(post.impressions) },
  { label: "Likes", getValue: (post) => formatCompact(post.likes) },
  { label: "Comments", getValue: (post) => formatCompact(post.comments) },
  { label: "Saves", getValue: (post) => formatCompact(post.saves) },
  { label: "Shares", getValue: (post) => formatCompact(post.shares) },
  { label: "Reposts", getValue: (post) => formatCompact(post.reposts) },
  {
    label: "Eng. rate",
    getValue: (post) => formatPercent(calcPostEngagementRate(post)),
    valueClassName: "text-primary",
  },
];
