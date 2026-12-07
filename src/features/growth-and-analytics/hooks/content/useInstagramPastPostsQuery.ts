import { useCallback } from "react";

import type { GrowthDateRange } from "@/features/growth-and-analytics/types/types";
import { fetchPastPostsForProfile } from "@/services/growth/pastPostsMetricsService";
import { useFetch } from "@/shared/hooks/useFetch";

/** Instagram posts in range for the active profile; empty for Facebook or no profile. */
export function useInstagramPastPostsQuery(
  isFacebook: boolean,
  profileId: string,
  range: GrowthDateRange,
) {
  const loadPosts = useCallback(
    () =>
      !isFacebook && profileId
        ? fetchPastPostsForProfile(profileId, range)
        : Promise.resolve([]),
    [isFacebook, profileId, range],
  );
  const { data, isLoading, error } = useFetch(loadPosts, []);
  return { pastPosts: data, isPostsLoading: isLoading, postsError: error };
}
