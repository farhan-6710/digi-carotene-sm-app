import { useQuery } from "@tanstack/react-query";

import { PostResultsHero } from "@/components/results/social-media/PostResultsHero";
import { PostNumbersCard } from "@/components/results/social-media/PostNumbersCard";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { FadeIn } from "@/components/shared/FadeIn";
import { DetailColumns } from "@/components/shared/DetailColumns";
import { SectionCard } from "@/components/shared/SectionCard";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchInstagramPosts } from "@/services/results/instagramService";
import { toPostRow } from "@/utils/results/social-media/instagramPostMetrics";
import { getPostVerdict, getUsualPost } from "@/utils/results/social-media/usualPost";

// One Instagram post: how it did next to the other posts of the account, then every number and the caption
export function PostResults({ post: storedPost, username, back, actions, errorBanner }) {
  const post = toPostRow(storedPost);

  // Fetch every stored post of the account, to compare this one with them
  const postsQuery = useQuery({
    queryKey: QUERY_KEYS.INSTAGRAM_POSTS(storedPost.account_id, undefined, undefined),
    queryFn: () => fetchInstagramPosts(storedPost.account_id),
  });
  const usual = postsQuery.data ? getUsualPost(post, postsQuery.data.map(toPostRow)) : null;
  const verdict = postsQuery.data ? getPostVerdict(post, usual) : null;

  return (
    <>
      <PostResultsHero post={post} username={username} usual={usual} verdict={verdict} back={back} actions={actions} />
      {errorBanner}
      {postsQuery.isError ? (
        <ErrorBanner message={postsQuery.error.message} onRetry={() => void postsQuery.refetch()} />
      ) : null}
      <DetailColumns
        side={
          <FadeIn>
            <SectionCard title="Caption">
              <p className="leading-relaxed whitespace-pre-wrap wrap-anywhere">{post.caption || "No caption."}</p>
              <p className="border-t pt-3 text-xs text-muted-foreground wrap-anywhere">Instagram post ID {storedPost.post_id}</p>
            </SectionCard>
          </FadeIn>
        }
      >
        <FadeIn>
          <PostNumbersCard post={post} usual={usual} />
        </FadeIn>
      </DetailColumns>
    </>
  );
}
