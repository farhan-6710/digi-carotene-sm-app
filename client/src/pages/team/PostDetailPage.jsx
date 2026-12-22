import { format } from "date-fns";
import { Pencil } from "lucide-react";
import { Link, useLocation, useNavigate, useParams } from "react-router";

import { PostContentDetails } from "@/components/posts/PostContentDetails";
import { PostDetailSummary } from "@/components/posts/PostDetailSummary";
import { PostDetailBackButton } from "@/components/posts/PostDetailBackButton";
import { PostDialog } from "@/components/posts/PostDialog";
import {
  buildPostsDayPath,
  buildPostsManagementPath,
  POSTS_MANAGEMENT_PATH,
} from "@/constants/routes/postsRoutes";
import { usePostDetailQuery } from "@/hooks/posts/usePostDetailQuery";
import { usePostDialog } from "@/hooks/posts/usePostDialog";
import { DetailPageLoading } from "@/components/shared/DetailPageLoading";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { navigateBackOrFallback } from "@/utils/shared/navigateBackOrFallback";
import { parseUrlDateParam } from "@/utils/shared/urlDateParams";
import { Button } from "@/components/ui/button";

export function PostDetailPage() {
  const { postId = "" } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { can } = usePermissions();
  const { post, contentView, isLoading, error, setError, reload } =
    usePostDetailQuery(postId);

  const scheduleDate = post ? parseUrlDateParam(post.to_be_posted_date) : null;
  const fallbackTo = scheduleDate ? buildPostsDayPath(scheduleDate) : POSTS_MANAGEMENT_PATH;
  const backLabel = scheduleDate ? "Back" : "Back to calendar";

  const { openEditDialogFromPost, dialog } = usePostDialog({ slots: [], reload, setError });

  const backButton = <PostDetailBackButton fallbackTo={fallbackTo} label={backLabel} />;

  if (isLoading && !post) {
    return <DetailPageLoading backButton={backButton} />;
  }

  if (!post) {
    return (
      <section className="space-y-4">
        <PageHeader
          heading="Post"
          description="Post details and schedule."
          backButton={<PostDetailBackButton fallbackTo={POSTS_MANAGEMENT_PATH} label="Back to calendar" />}
        />
        <ErrorBanner message={error ?? "Post not found."} />
      </section>
    );
  }

  const heading = post.post_title?.trim() || "Untitled post";
  const description = scheduleDate
    ? `Scheduled for ${format(scheduleDate, "MMMM d, yyyy")}.`
    : "Review schedule, platforms, and publish details for this post.";

  return (
    <PageContent>
      <PageHeader
        heading={heading}
        description={description}
        backButton={backButton}
        actions={
          <>
            <Button asChild variant="outline">
              <Link
                to={
                  scheduleDate
                    ? buildPostsManagementPath(scheduleDate)
                    : POSTS_MANAGEMENT_PATH
                }
              >
                Calendar
              </Link>
            </Button>
            {can("posts.update") ? (
              <Button
                type="button"
                variant="outline"
                className="rounded-full"
                onClick={() => openEditDialogFromPost(post)}
              >
                <Pencil className="mr-2 size-4" />
                Edit
              </Button>
            ) : null}
          </>
        }
      />

      {error ? <ErrorBanner message={error} /> : null}

      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
        <PostDetailSummary post={post} />
        {contentView ? <PostContentDetails content={contentView} /> : null}
      </div>

      <PostDialog
        {...dialog}
        onDelete={
          dialog.onDelete
            ? async () => {
                await dialog.onDelete?.();
                navigateBackOrFallback(navigate, location, fallbackTo);
              }
            : undefined
        }
      />
    </PageContent>
  );
}
