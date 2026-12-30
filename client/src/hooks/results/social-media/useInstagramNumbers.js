import { useQuery } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchInstagramFollowers, fetchInstagramPosts } from "@/services/results/instagramService";

const NO_ROWS = [];

// The posts and the new followers of an Instagram profile in a period. Without a profile nothing is loaded
export function useInstagramNumbers(profile, { from, to }) {
  const posts = useQuery({
    queryKey: QUERY_KEYS.INSTAGRAM_POSTS(profile?.id, from, to),
    queryFn: () => fetchInstagramPosts(profile.id, { from, to }),
    enabled: Boolean(profile),
  });
  const followers = useQuery({
    queryKey: QUERY_KEYS.INSTAGRAM_FOLLOWERS(profile?.id, from, to),
    queryFn: () => fetchInstagramFollowers(profile.id, { from, to }),
    enabled: Boolean(profile),
  });
  const failed = [posts, followers].filter((query) => query.isError);

  return {
    posts: posts.data ?? NO_ROWS,
    followerDays: followers.data ?? NO_ROWS,
    isLoading: posts.isLoading || followers.isLoading,
    isLoaded: Boolean(posts.data && followers.data),
    isLoadingError: failed.some((query) => query.isLoadingError),
    error: failed[0]?.error.message ?? null,
    retry: () => failed.forEach((query) => void query.refetch()),
  };
}
