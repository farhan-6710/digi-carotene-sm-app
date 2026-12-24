import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import { useLocation, useNavigate, useParams } from "react-router";

import { DetailsCard } from "@/components/shared/DetailsCard";
import { PageContent } from "@/components/layout/PageContent";
import { PostContent } from "@/components/posts/PostContent";
import { PostFormSheet } from "@/components/posts/PostFormSheet";
import { PostHero } from "@/components/posts/PostHero";
import { PostLinksList } from "@/components/posts/PostLinksList";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { RecordColumns } from "@/components/shared/RecordColumns";
import { POSTS_PATH } from "@/constants/routes/postsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { fetchPost } from "@/services/posts/postsService";
import { buildPostContentView } from "@/utils/posts/postContentViewUtils";
import { listPostLinks } from "@/utils/posts/postDetailUtils";
import { toDayAndTimeText } from "@/utils/posts/plannedText";
import { goBack } from "@/utils/shared/goBack";

// One post: when it goes out, how far it is, and what to make
export function PostDetailPage() {
  const { postId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const canUpdate = usePermissions().can("posts.update");
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Fetch the post
  const postQuery = useQuery({ queryKey: QUERY_KEYS.POST(postId), queryFn: () => fetchPost(postId) });
  const post = postQuery.data;
  const error = postQuery.error?.message;
  const retry = () => void postQuery.refetch();

  // Back goes to the previous page. Opened from a link there is none, so it goes to Posts
  const leave = () => goBack(navigate, location, POSTS_PATH);
  const back = {
    to: POSTS_PATH,
    label: "Back",
    onClick: (event) => {
      event.preventDefault();
      leave();
    },
  };

  if (postQuery.isPending) return <DetailPageSkeleton back={back} hasPicture />;

  if (!post) {
    return (
      <section className="space-y-4">
        <PageHeader heading="Post" back={back} />
        <ErrorBanner message={error ?? "Post not found."} onRetry={retry} />
      </section>
    );
  }

  const links = listPostLinks(post.socials ?? [], post.post_links ?? {});
  const details = [
    ...(links.length > 0 ? [{ label: "Where to see it", value: <PostLinksList links={links} /> }] : []),
    ...(post.client_name?.trim() ? [{ label: "Client", value: post.client_name.trim() }] : []),
    { label: "Added", value: toDayAndTimeText(post.created_at) },
  ];

  return (
    <PageContent className="space-y-5">
      {error ? <ErrorBanner message={error} onRetry={retry} /> : null}

      <PostHero post={post} back={back} canUpdate={canUpdate} onEdit={() => setIsFormOpen(true)} onDeleted={leave} />
      <RecordColumns side={<DetailsCard details={details} />}>
        <PostContent content={buildPostContentView(post, post.plan_content)} />
      </RecordColumns>

      <AnimatePresence>
        {isFormOpen ? <PostFormSheet post={post} onClose={() => setIsFormOpen(false)} /> : null}
      </AnimatePresence>
    </PageContent>
  );
}
