import { useCallback } from "react";

import { fetchDailyFollowersForProfile } from "@/services/growth/instagramDailyFollowersService";
import { useFetch } from "@/shared/hooks/useFetch";

/** Daily Instagram follower gains in range; empty for Facebook or no profile. */
export function useInstagramDailyFollowersQuery(isFacebook, profileId, range) {
  const loadFollowers = useCallback(
    () =>
      !isFacebook && profileId
        ? fetchDailyFollowersForProfile(profileId, range)
        : Promise.resolve([]),
    [isFacebook, profileId, range],
  );
  const { data, isLoading, error } = useFetch(loadFollowers, []);
  return { dailyFollowers: data, isFollowersLoading: isLoading, followersError: error };
}
