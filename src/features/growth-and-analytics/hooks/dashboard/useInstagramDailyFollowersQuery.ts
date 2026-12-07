import { useCallback } from "react";

import type { GrowthDateRange } from "@/features/growth-and-analytics/types/types";
import { fetchDailyFollowersForProfile } from "@/services/growth/instagramDailyFollowersService";
import { useFetch } from "@/shared/hooks/useFetch";

/** Daily Instagram follower gains in range; empty for Facebook or no profile. */
export function useInstagramDailyFollowersQuery(
  isFacebook: boolean,
  profileId: string,
  range: GrowthDateRange,
) {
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
