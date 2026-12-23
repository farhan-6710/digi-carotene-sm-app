import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { Pencil } from "lucide-react";
import { Link, useLocation, useNavigate, useParams } from "react-router";

import { PageContent } from "@/components/layout/PageContent";
import { PostContentDetails } from "@/components/posts/PostContentDetails";
import { PostDetailBackButton } from "@/components/posts/PostDetailBackButton";
import { PostDetailSummary } from "@/components/posts/PostDetailSummary";
import { PostFormDialog } from "@/components/posts/PostFormDialog";
import { DetailPageLoading } from "@/components/shared/DetailPageLoading";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { buildPostsDayPath, buildPostsManagementPath, POSTS_MANAGEMENT_PATH } from "@/constants/routes/postsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { fetchPost } from "@/services/posts/postsService";
import { buildPostContentView } from "@/utils/posts/postContentViewUtils";
import { goBack } from "@/utils/shared/goBack";
import { parseUrlDateParam } from "@/utils/shared/urlDateParams";

// One post: its schedule, platforms and links, and the content from its production plan
export function PostDetailPage() {
  const { postId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { can } = usePermissions();
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Fetch the post
  const postQuery = useQuery({ queryKey: QUERY_KEYS.POST(postId), queryFn: () => fetchPost(postId) });
  const post = postQuery.data;
  const error = postQuery.error?.message;
  const retry = () => void postQuery.refetch();

  if (postQuery.isPending) {
    return (
      <DetailPageLoading backButton={<PostDetailBackButton fallbackTo={POSTS_MANAGEMENT_PATH} label="Back to calendar" />} />
    );
  }

  if (!post) {
    return (
      <section className="space-y-4">
        <PageHeader
          heading="Post"
          description="Post details and schedule."
          backButton={<PostDetailBackButton fallbackTo={POSTS_MANAGEMENT_PATH} label="Back to calendar" />}
        />
        <ErrorBanner message={error ?? "Post not found."} onRetry={retry} />
      </section>
    );
  }

  const day = parseUrlDateParam(post.to_be_posted_date);
  const dayPath = buildPostsDayPath(day);

  // The content comes from the production plan of the post, or from the post itself
  const content = buildPostContentView(post, post.plan_content);

  return (
    <PageContent>
      <PageHeader
        heading={post.post_title?.trim() || "Untitled post"}
        description={`Scheduled for ${format(day, "MMMM d, yyyy")}.`}
        backButton={<PostDetailBackButton fallbackTo={dayPath} label="Back" />}
        actions={
          <>
            <Button asChild variant="outline">
              <Link to={buildPostsManagementPath(day)}>Calendar</Link>
            </Button>
            {can("posts.update") ? (
              <Button type="button" variant="outline" className="rounded-full" onClick={() => setIsFormOpen(true)}>
                <Pencil className="mr-2 size-4" />
                Edit
              </Button>
            ) : null}
          </>
        }
      />

      {error ? <ErrorBanner message={error} onRetry={retry} /> : null}

      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
        <PostDetailSummary post={post} />
        {content ? <PostContentDetails content={content} /> : null}
      </div>

      <PostFormDialog
        post={post}
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        onDeleted={() => goBack(navigate, location, dayPath)}
      />
    </PageContent>
  );
}
