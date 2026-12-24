import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import { Building2, CalendarPlus, FileText, FolderKanban, Link2, Pencil, Share2 } from "lucide-react";
import { Link, useLocation, useNavigate, useParams } from "react-router";

import { DetailsCard } from "@/components/shared/DetailsCard";
import { PageContent } from "@/components/layout/PageContent";
import { PostContent } from "@/components/posts/PostContent";
import { PostFormSheet } from "@/components/posts/PostFormSheet";
import { PostLinksList } from "@/components/posts/PostLinksList";
import { PostMoreMenu } from "@/components/posts/PostMoreMenu";
import { PostProgressCard } from "@/components/posts/PostProgressCard";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { RecordPicture } from "@/components/shared/RecordPicture";
import { Button } from "@/components/ui/button";
import { postTypeLabels } from "@/constants/posts/postsManagement";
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

// One post: how far it is, what to make, and where it belongs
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

  if (postQuery.isPending) return <DetailPageSkeleton back={back} hasFacts={false} hasPicture />;

  if (!post) {
    return (
      <section className="space-y-4">
        <PageHeader heading="Post" back={back} />
        <ErrorBanner message={error ?? "Post not found."} onRetry={retry} />
      </section>
    );
  }

  const projectLink = (
    <Link to={buildProjectDetailPath(post.project_id)} className="text-primary hover:underline">
      {post.project_name?.trim() || "Project"}
    </Link>
  );
  const details = [
    { label: "Client", value: post.client_name?.trim() || "—", icon: Building2 },
    { label: "Project", value: projectLink, icon: FolderKanban },
    { label: "Platforms", value: (post.socials ?? []).join(", ") || "No platform yet", icon: Share2 },
    {
      label: "Where to see it",
      value: <PostLinksList links={listPostLinks(post.socials ?? [], post.post_links ?? {})} />,
      icon: Link2,
    },
    { label: "Added", value: toDayAndTimeText(post.created_at), icon: CalendarPlus },
  ];

  return (
    <PageContent>
      <PageHeader
        picture={<RecordPicture icon={FileText} />}
        heading={getPostTitle(post)}
        description={[postTypeLabels[post.post_type], post.client_name ?? post.project_name].filter(Boolean).join(" · ")}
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

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-6">
          <PostProgressCard post={post} canUpdate={canUpdate} />
          <PostContent content={buildPostContentView(post, post.plan_content)} />
        </div>
        <DetailsCard details={details} />
      </div>

      <AnimatePresence>
        {isFormOpen ? <PostFormSheet post={post} onClose={() => setIsFormOpen(false)} /> : null}
      </AnimatePresence>
    </PageContent>
  );
}
