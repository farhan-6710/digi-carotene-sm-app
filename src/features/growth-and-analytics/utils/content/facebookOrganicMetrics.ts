import type { OrganicAccount } from "@/features/growth-and-analytics/types/accounts";
import type {
  ContentPostRow,
  DailyMetricRow,
  InteractionTotals,
  PostRow,
} from "@/features/growth-and-analytics/types/content";
import type { GrowthDateRange } from "@/features/growth-and-analytics/types/types";
import { buildFacebookDailyRowsFromInsights } from "@/features/growth-and-analytics/utils/content/facebookDailyRows";
import {
  mapFacebookPostsToContentRows,
  mapFacebookPostToPostRow,
} from "@/features/growth-and-analytics/utils/content/facebookPostRows";
import type { FbPostItem } from "@/services/growth/metaFacebookService";

export type InsightSeries = {
  name?: string;
  values?: Array<{ value?: number; end_time?: string }>;
};

export type FacebookOrganicAnalytics = {
  dailyRows: DailyMetricRow[];
  posts: PostRow[];
  contentRows: ContentPostRow[];
  interactionTotals: InteractionTotals;
  pageImpressions: number;
  pageEngagements: number;
  fanAdds: number;
};

function isPostInRange(createdAt: string, range: GrowthDateRange): boolean {
  const day = createdAt.slice(0, 10);
  if (range.from && day < range.from) return false;
  if (range.to && day > range.to) return false;
  return true;
}

function sumInsightValues(series: InsightSeries | undefined): number {
  if (!series?.values) return 0;
  return series.values.reduce((sum, point) => sum + (point.value ?? 0), 0);
}

export function buildFacebookOrganicAnalytics(params: {
  account: OrganicAccount;
  range: GrowthDateRange;
  insights: InsightSeries[];
  fbPosts: FbPostItem[];
}): FacebookOrganicAnalytics {
  const { account, range, insights, fbPosts } = params;
  const dailyRows = buildFacebookDailyRowsFromInsights(account, insights);
  const posts = fbPosts
    .map(mapFacebookPostToPostRow)
    .filter((post) => isPostInRange(post.postedAt, range))
    .sort((a, b) => b.postedAt.localeCompare(a.postedAt));

  const interactionTotals = posts.reduce<InteractionTotals>(
    (totals, post) => ({
      likes: totals.likes + post.likes,
      comments: totals.comments + post.comments,
      saves: 0,
      shares: totals.shares + post.shares,
      reposts: 0,
      views: 0,
    }),
    { likes: 0, comments: 0, saves: 0, shares: 0, reposts: 0, views: 0 },
  );

  const impressionsSeries = insights.find(
    (item) =>
      item.name === "page_media_view" || item.name === "page_impressions",
  );
  const engagementsSeries = insights.find(
    (item) => item.name === "page_post_engagements",
  );
  const fanAddsSeries = insights.find(
    (item) =>
      item.name === "page_daily_follows_unique" ||
      item.name === "page_daily_follows" ||
      item.name === "page_fan_adds",
  );

  return {
    dailyRows,
    posts,
    contentRows: mapFacebookPostsToContentRows(posts),
    interactionTotals,
    pageImpressions: sumInsightValues(impressionsSeries),
    pageEngagements: sumInsightValues(engagementsSeries),
    fanAdds: sumInsightValues(fanAddsSeries),
  };
}
