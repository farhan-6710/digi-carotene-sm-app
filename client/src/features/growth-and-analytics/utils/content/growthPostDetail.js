import { calcPostEngagementRate, mapDbMediaTypeToUi } from "@/features/growth-and-analytics/utils/content/instagramPostMetrics";

export function buildGrowthPostDetailView(post, accountUsername, neighbors) {
  return {
    post,
    accountUsername,
    mediaTypeLabel: mapDbMediaTypeToUi(post.mediaType),
    engagementRate: calcPostEngagementRate(post),
    previousPostId: neighbors.previousPostId,
    nextPostId: neighbors.nextPostId,
  };
}
