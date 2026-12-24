import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { useLocation, useParams } from "react-router";

import { mapDbMediaTypeToUi } from "@/utils/growth/content/instagramPostMetrics";
import { AskPulseButton } from "@/components/assistant/AskPulseButton";
import { GrowthDetailError } from "@/components/growth/detail/GrowthDetailError";
import { GrowthDetailPager } from "@/components/growth/detail/GrowthDetailPager";
import { PostResults } from "@/components/growth/social-media/PostResults";
import { PageContent } from "@/components/layout/PageContent";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";
import { fetchInstagramPost } from "@/services/growth/instagramService";

// One Instagram post, with links to the post before and after it
export function SocialMediaPostPage() {
  const { buildPostDetailPath, postsPath } = useGrowthPaths();
  const { postId = "" } = useParams();
  // The account, period, order and format of the list, so Back returns to the same list
  const { search } = useLocation();

  // Fetch the post, its account and its neighbours
  const query = useQuery({ queryKey: QUERY_KEYS.INSTAGRAM_POST(postId), queryFn: () => fetchInstagramPost(postId) });
  const page = query.data;
  const retry = () => void query.refetch();

  const back = { to: `${postsPath}${search}`, label: "Back to posts" };

  if (query.isPending) return <DetailPageSkeleton back={back} hasFacts={false} hasNumbers />;

  if (!page) {
    return (
      <GrowthDetailError
        back={back}
        entity="Post"
        message={query.error?.message ?? "Post not found."}
        onRetry={query.isError ? retry : undefined}
      />
    );
  }

  return (
    <PageContent>
      <PageHeader
        heading={`${mapDbMediaTypeToUi(page.post.media_type)} post`}
        description={format(new Date(page.post.created_at), "EEEE, MMMM d, yyyy")}
        back={back}
        actions={
          <>
            <AskPulseButton />
            <GrowthDetailPager
              entity="post"
              previousHref={page.previous_id ? `${buildPostDetailPath(page.previous_id)}${search}` : null}
              nextHref={page.next_id ? `${buildPostDetailPath(page.next_id)}${search}` : null}
            />
          </>
        }
      />

      {query.isError ? <ErrorBanner message={query.error.message} onRetry={retry} /> : null}

      <PostResults key={page.post.id} post={page.post} username={page.profile?.username ?? "Unknown account"} />
    </PageContent>
  );
}
