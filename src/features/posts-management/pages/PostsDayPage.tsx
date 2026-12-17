import { format } from "date-fns";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { Plus } from "lucide-react";
import { useMemo } from "react";

import { DayPostsTable } from "@/features/posts-management/components/DayPostsTable";
import {
  buildAddPostsPath,
  buildPostDetailPath,
  buildPostsManagementPath,
  parsePostsDayDateParam,
} from "@/features/posts-management/constants/routes";
import { usePostsDayQuery } from "@/features/posts-management/hooks/usePostsDayQuery";
import { usePostsFilterParams } from "@/features/posts-management/hooks/usePostsFilterParams";
import { usePermissions } from "@/shared/hooks/usePermissions";
import { filterPostsByScope } from "@/features/posts-management/utils/postsFilterUtils";
import { DetailPageLoading } from "@/shared/components/DetailPageLoading";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { PageContent } from "@/shared/components/PageContent";
import { PageHeader } from "@/shared/components/PageHeader";
import { Button } from "@/shared/ui/button";
import { BackLinkButton } from "@/shared/components/BackLinkButton";

export function PostsDayPage() {
  const navigate = useNavigate();
  const { date: dateParam } = useParams();
  const [searchParams] = useSearchParams();
  const day = parsePostsDayDateParam(dateParam);
  const { can } = usePermissions();
  const {
    selectedClientIds,
    selectedProjectIds,
    setSelectedClientIds,
    setSelectedProjectIds,
  } = usePostsFilterParams();

  const { posts, projects, isLoading, error, reload } = usePostsDayQuery(day);

  const filteredPosts = useMemo(
    () => filterPostsByScope(posts, projects, { clientIds: selectedClientIds, projectIds: selectedProjectIds }),
    [posts, projects, selectedClientIds, selectedProjectIds],
  );
  const backButton = (
    <BackLinkButton to={buildPostsManagementPath(day ?? undefined, searchParams)} label="Back to posts" />
  );

  if (!day) {
    return (
      <section className="space-y-4">
        <PageHeader
          backButton={backButton}
        />
        <ErrorBanner message="That date is invalid. Pick a day from the posts calendar." />
      </section>
    );
  }

  if (isLoading) {
    return (
      <DetailPageLoading
        backButton={backButton}
      />
    );
  }

  const dayLabel = format(day, "EEEE, MMMM d, yyyy");

  return (
    <PageContent>
      <PageHeader
        heading={dayLabel}
        description={`Review and manage every post scheduled for ${format(day, "MMMM d")}.`}
        backButton={backButton}
        actions={
          can("posts.create") ? (
            <Button asChild>
              <Link to={buildAddPostsPath({ date: day, returnToDay: true })}>
                <Plus className="mr-2 size-4" />
                Add Post
              </Link>
            </Button>
          ) : null
        }
      />

      {error ? <ErrorBanner message={error} /> : null}

      {error && posts.length === 0 ? null : (
        <DayPostsTable
          posts={filteredPosts}
          projects={projects}
          isLoading={isLoading}
          canDelete={can("posts.delete")}
          reload={reload}
          selectedClientIds={selectedClientIds}
          selectedProjectIds={selectedProjectIds}
          onClientChange={setSelectedClientIds}
          onProjectChange={setSelectedProjectIds}
          onOpenPost={(post) => navigate(buildPostDetailPath(post.id))}
        />
      )}
    </PageContent>
  );
}
