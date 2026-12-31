import { useQuery } from "@tanstack/react-query";
import { useLocation, useParams } from "react-router";

import { AskPulseButton } from "@/components/assistant/AskPulseButton";
import { ItemNotLoaded } from "@/components/results/shared/ItemNotLoaded";
import { PreviousNextButtons } from "@/components/results/shared/PreviousNextButtons";
import { PostResults } from "@/components/results/social-media/PostResults";
import { PageContent } from "@/components/layout/PageContent";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useResultsPaths } from "@/hooks/results/shared/useResultsPaths";
import { fetchInstagramPost } from "@/services/results/instagramService";

// One Instagram post, with links to the post before and after it
export function SocialMediaPostPage() {
  const { buildPostDetailPath, postsPath } = useResultsPaths();
  const { postId = "" } = useParams();
  // The account, period, order and format of the list, so Back returns to the same list
  const { search } = useLocation();

  // Fetch the post, its account and its neighbours
  const query = useQuery({ queryKey: QUERY_KEYS.INSTAGRAM_POST(postId), queryFn: () => fetchInstagramPost(postId) });
  const page = query.data;
  const retry = () => void query.refetch();

  const back = { to: `${postsPath}${search}`, label: "Back to posts" };

  if (query.isPending) return <DetailPageSkeleton back={back} />;

  if (!page) {
    return (
      <ItemNotLoaded
        back={back}
        entity="Post"
        message={query.error?.message ?? "Post not found."}
        onRetry={query.isError ? retry : undefined}
      />
    );
  }

  return (
    <PageContent className="space-y-5">
      <PostResults
        key={page.post.id}
        post={page.post}
        username={page.profile?.username ?? "Unknown account"}
        back={back}
        errorBanner={query.isError ? <ErrorBanner message={query.error.message} onRetry={retry} /> : null}
        actions={
          <>
            <AskPulseButton />
            <PreviousNextButtons
              entity="post"
              previousHref={page.previous_id ? `${buildPostDetailPath(page.previous_id)}${search}` : null}
              nextHref={page.next_id ? `${buildPostDetailPath(page.next_id)}${search}` : null}
            />
          </>
        }
      />
    </PageContent>
  );
}
