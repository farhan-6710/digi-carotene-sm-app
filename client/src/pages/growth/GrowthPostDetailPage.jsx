import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";

import { mapDbMediaTypeToUi } from "@/utils/growth/content/instagramPostMetrics";
import { GrowthDetailError } from "@/components/growth/detail/GrowthDetailError";
import { GrowthDetailPager } from "@/components/growth/detail/GrowthDetailPager";
import { GrowthPostProfileCard } from "@/components/growth/detail/GrowthPostProfileCard";
import { PageContent } from "@/components/layout/PageContent";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";
import { fetchInstagramPost } from "@/services/growth/instagramService";

// One Instagram post, with links to the post before and after it
export function GrowthPostDetailPage() {
  const { buildPostDetailPath, contentPerformancePath } = useGrowthPaths();
  const { postId = "" } = useParams();

  // Fetch the post, its account and its neighbours
  const query = useQuery({ queryKey: QUERY_KEYS.INSTAGRAM_POST(postId), queryFn: () => fetchInstagramPost(postId) });
  const page = query.data;
  const retry = () => void query.refetch();

  const back = { to: contentPerformancePath, label: "Back to content performance" };

  if (query.isPending) return <DetailPageSkeleton back={back} />;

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
        back={back}
        actions={
          <GrowthDetailPager
            entity="post"
            previousHref={page.previous_id ? buildPostDetailPath(page.previous_id) : null}
            nextHref={page.next_id ? buildPostDetailPath(page.next_id) : null}
          />
        }
      />

      {query.isError ? <ErrorBanner message={query.error.message} onRetry={retry} /> : null}

      <GrowthPostProfileCard post={page.post} username={page.profile?.username ?? "Unknown account"} />
    </PageContent>
  );
}
