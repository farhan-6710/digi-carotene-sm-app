import { useCallback } from "react";

import { fetchInstagramProfileById } from "@/services/growth/instagramProfilesService";
import {
  fetchPastPostById,
  fetchPastPostNeighborIds,
} from "@/services/growth/pastPostsMetricsService";
import { useFetch } from "@/shared/hooks/useFetch";
import { buildGrowthPostDetailView } from "@/features/growth-and-analytics/utils/content/growthPostDetail";

const EMPTY = null;

export function useGrowthPostDetailQuery(postId) {
  const load = useCallback(async () => {
    if (!postId) return EMPTY;

    const post = await fetchPastPostById(postId);
    if (!post) return EMPTY;

    const [profile, neighbors] = await Promise.all([
      fetchInstagramProfileById(post.accountId),
      fetchPastPostNeighborIds(post),
    ]);
    const accountUsername = profile?.username ?? "Unknown account";

    return buildGrowthPostDetailView(post, accountUsername, neighbors);
  }, [postId]);

  const { data, isLoading, error, reload } = useFetch(load, EMPTY);

  return {
    view: data,
    isLoading,
    error,
    reload,
  };
}
