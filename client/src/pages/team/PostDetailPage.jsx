import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import { Pencil } from "lucide-react";
import { Link, useLocation, useNavigate, useParams } from "react-router";

import { DetailsCard } from "@/components/clients/DetailsCard";
import { PageContent } from "@/components/layout/PageContent";
import { PostContent } from "@/components/posts/PostContent";
import { PostFacts } from "@/components/posts/PostFacts";
import { PostFormSheet } from "@/components/posts/PostFormSheet";
import { PostLinksList } from "@/components/posts/PostLinksList";
import { PostMoreMenu } from "@/components/posts/PostMoreMenu";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { POSTS_PATH } from "@/constants/routes/postsRoutes";
import { buildProjectDetailPath } from "@/constants/routes/projectsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { fetchPost } from "@/services/posts/postsService";
import { buildPostContentView } from "@/utils/posts/postContentViewUtils";
import { listPostLinks } from "@/utils/posts/postDetailUtils";
import { getPostTitle } from "@/utils/posts/postNames";
import { toDayAndTimeText } from "@/utils/posts/plannedText";
import { goBack } from "@/utils/shared/goBack";

// One post: its status and dates, what to make, and where it belongs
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

  if (postQuery.isPending) return <DetailPageSkeleton back={back} />;

  if (!post) {
    return (
      <section className="space-y-4">
        <PageHeader heading="Post" back={back} />
        <ErrorBanner message={error ?? "Post not found."} onRetry={retry} />
      </section>
    );
  }

  const details = [
    { label: "Client", value: post.client_name?.trim() || "—" },
    {
      label: "Project",
      value: (
        <Link to={buildProjectDetailPath(post.project_id)} className="text-primary hover:underline">
          {post.project_name?.trim() || "Project"}
        </Link>
      ),
    },
    { label: "Where to see it", value: <PostLinksList links={listPostLinks(post.socials ?? [], post.post_links ?? {})} /> },
    { label: "Added", value: toDayAndTimeText(post.created_at) },
  ];

  return (
    <PageContent>
      <PageHeader
        heading={getPostTitle(post)}
        description={post.client_name ?? post.project_name}
        back={back}
        oneSmallAction
        actions={
          <>
            {canUpdate ? (
              <Button type="button" variant="outline" onClick={() => setIsFormOpen(true)}>
                <Pencil aria-hidden="true" />
                <span className="sr-only sm:not-sr-only">Edit</span>
              </Button>
            ) : null}
            <PostMoreMenu post={post} onDeleted={leave} />
          </>
        }
      />

      {error ? <ErrorBanner message={error} onRetry={retry} /> : null}

      <PostFacts post={post} canUpdate={canUpdate} />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <PostContent content={buildPostContentView(post, post.plan_content)} />
        <DetailsCard details={details} />
      </div>

      <AnimatePresence>
        {isFormOpen ? <PostFormSheet post={post} onClose={() => setIsFormOpen(false)} /> : null}
      </AnimatePresence>
    </PageContent>
  );
}
