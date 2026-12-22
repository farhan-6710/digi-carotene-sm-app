import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { Plus } from "lucide-react";
import { Link, useParams, useSearchParams } from "react-router";

import { PageContent } from "@/components/layout/PageContent";
import { DayPostsTable } from "@/components/posts/DayPostsTable";
import { BackLinkButton } from "@/components/shared/BackLinkButton";
import { DetailPageLoading } from "@/components/shared/DetailPageLoading";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { buildAddPostsPath, buildPostsManagementPath, parsePostsDayDateParam } from "@/constants/routes/postsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePostsFilterParams } from "@/hooks/posts/usePostsFilterParams";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { fetchPosts } from "@/services/posts/postsService";
import { fetchProjectsScoped } from "@/services/projects/projectsService";
import { filterPostsByScope } from "@/utils/posts/postsFilterUtils";

// The posts of one day
export function PostsDayPage() {
  const { date } = useParams();
  const [searchParams] = useSearchParams();
  const { can } = usePermissions();
  const filters = usePostsFilterParams();
  const day = parsePostsDayDateParam(date);

  // Fetch the posts of this day, and the projects for the filters
  const posts = useQuery({
    queryKey: QUERY_KEYS.POSTS_LIST(date, date),
    queryFn: () => fetchPosts({ from: date, to: date }),
    enabled: day !== null,
  });
  const projects = useQuery({ queryKey: QUERY_KEYS.SM_PROJECTS, queryFn: fetchProjectsScoped });
  const error = posts.error ?? projects.error;

  const backButton = (
    <BackLinkButton to={buildPostsManagementPath(day ?? undefined, searchParams)} label="Back to posts" />
  );

  if (!day) {
    return (
      <section className="space-y-4">
        <PageHeader backButton={backButton} />
        <ErrorBanner message="That date is invalid. Pick a day from the posts calendar." />
      </section>
    );
  }

  if (posts.isPending || projects.isPending) return <DetailPageLoading backButton={backButton} />;

  return (
    <PageContent>
      <PageHeader
        heading={format(day, "EEEE, MMMM d, yyyy")}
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

      {error ? (
        <ErrorBanner message={error.message} onRetry={() => void Promise.all([posts.refetch(), projects.refetch()])} />
      ) : null}

      {posts.isLoadingError || projects.isLoadingError ? null : (
        <DayPostsTable
          posts={filterPostsByScope(posts.data, projects.data, {
            clientIds: filters.selectedClientIds,
            projectIds: filters.selectedProjectIds,
          })}
          projects={projects.data}
          canDelete={can("posts.delete")}
          filters={filters}
        />
      )}
    </PageContent>
  );
}
