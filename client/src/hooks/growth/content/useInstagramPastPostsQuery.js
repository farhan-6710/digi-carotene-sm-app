import { useCallback } from "react";

import { fetchPastPostsForProfile } from "@/services/growth/pastPostsMetricsService";
import { useFetch } from "@/hooks/shared/useFetch";

/** Instagram posts in range for the active profile; empty for Facebook or no profile. */
export function useInstagramPastPostsQuery(isFacebook, profileId, range) {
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
