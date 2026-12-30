import { Fragment } from "react";
import { useQuery } from "@tanstack/react-query";

import { PostsNumbersTable } from "@/components/results/social-media/PostsNumbersTable";
import { ChartSkeleton } from "@/components/shared/ChartSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { StatsCards } from "@/components/shared/StatsCards";
import { FACEBOOK_POST_NUMBERS, FACEBOOK_POSTS_GRID } from "@/constants/results/social-media/postsList";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchFacebookNumbers } from "@/services/results/liveNumbersService";
import { buildFacebookPostsCards } from "@/utils/results/social-media/postsNumbers";

// How the Facebook posts of the period did. The numbers come live from Facebook
export function FacebookPosts({ account, range }) {
  // Fetch the posts of the period
  const query = useQuery({
    queryKey: QUERY_KEYS.FACEBOOK_NUMBERS(account.id, range.from, range.to),
    queryFn: () => fetchFacebookNumbers(account.id, range),
  });
  const posts = query.data?.posts ?? [];

  return (
    // key: another account or period comes in softly again
    <Fragment key={`${account.id} ${range.from} ${range.to}`}>
      {query.isError ? <ErrorBanner message={query.error.message} onRetry={() => void query.refetch()} /> : null}
      {query.isLoadingError ? null : <StatsCards cards={buildFacebookPostsCards(posts)} isLoading={query.isPending} />}
      {query.isPending ? <ChartSkeleton /> : null}
      {query.data ? (
        <PostsNumbersTable
          posts={posts}
          numbers={FACEBOOK_POST_NUMBERS}
          gridClass={FACEBOOK_POSTS_GRID}
          isFacebook
        />
      ) : null}
    </Fragment>
  );
}
