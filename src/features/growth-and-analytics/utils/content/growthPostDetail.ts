import type {
  GrowthPostDetailView,
  PastPostMetric,
} from "@/features/growth-and-analytics/types/content";
import { calcPostEngagementRate, mapDbMediaTypeToUi } from "@/features/growth-and-analytics/utils/content/instagramPostMetrics";

export function buildGrowthPostDetailView(
  post: PastPostMetric,
  accountUsername: string,
  neighbors: { previousPostId: string | null; nextPostId: string | null },
): GrowthPostDetailView {
  return {
    post,
    accountUsername,
    mediaTypeLabel: mapDbMediaTypeToUi(post.mediaType),
    engagementRate: calcPostEngagementRate(post),
    previousPostId: neighbors.previousPostId,
    nextPostId: neighbors.nextPostId,
  };
}
