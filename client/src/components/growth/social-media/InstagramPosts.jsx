import { Fragment } from "react";
import { useQuery } from "@tanstack/react-query";

import { FormatResultsCard } from "@/components/growth/social-media/FormatResultsCard";
import { PostsNumbersTable } from "@/components/growth/social-media/PostsNumbersTable";
import { ChartSkeleton } from "@/components/shared/ChartSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { StatsCards } from "@/components/shared/StatsCards";
import { INSTAGRAM_POST_NUMBERS, INSTAGRAM_POSTS_GRID } from "@/constants/growth/social-media/postsList";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchInstagramPosts } from "@/services/growth/instagramService";
import { toPostRow } from "@/utils/growth/content/instagramPostMetrics";
import { buildInstagramPostsCards } from "@/utils/growth/social-media/postsNumbers";

const NO_POSTS = [];

// How the Instagram posts of the period did: the totals, the best format and a row for each post.
// profile: undefined when the account has no Instagram profile yet, so there are no posts to load
export function InstagramPosts({ profile, range }) {
  // Fetch the posts of the period
  const query = useQuery({
    queryKey: QUERY_KEYS.INSTAGRAM_POSTS(profile?.id, range.from, range.to),
    queryFn: () => fetchInstagramPosts(profile.id, range),
    enabled: Boolean(profile),
  });
  const posts = (query.data ?? NO_POSTS).map(toPostRow);

  return (
    // key: another account or period comes in softly again
    <Fragment key={`${profile?.id} ${range.from} ${range.to}`}>
      {query.isError ? <ErrorBanner message={query.error.message} onRetry={() => void query.refetch()} /> : null}

      {query.isLoadingError ? null : (
        <>
          <StatsCards cards={buildInstagramPostsCards(posts)} isLoading={query.isLoading} />
          {query.isLoading ? (
            <ChartSkeleton />
          ) : (
            <>
              <FormatResultsCard posts={posts} />
              <PostsNumbersTable
                posts={posts}
                numbers={INSTAGRAM_POST_NUMBERS}
                gridClass={INSTAGRAM_POSTS_GRID}
              />
            </>
          )}
        </>
      )}
    </Fragment>
  );
}
