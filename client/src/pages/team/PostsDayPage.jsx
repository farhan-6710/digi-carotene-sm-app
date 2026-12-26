import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { Plus } from "lucide-react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";

import { PageContent } from "@/components/layout/PageContent";
import { PostsFilters } from "@/components/posts/PostsFilters";
import { PostsTable } from "@/components/posts/PostsTable";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { PermissionButton } from "@/components/shared/PermissionButton";
import { buildAddPostsPath, buildPostsPath, parsePostsDayDateParam } from "@/constants/routes/postsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePostsFilterParams } from "@/hooks/posts/usePostsFilterParams";
import { usePermission } from "@/hooks/shared/usePermission";
import { fetchPosts } from "@/services/posts/postsService";
import { fetchProjects } from "@/services/projects/projectsService";
import { filterPostsByScope } from "@/utils/posts/postsFilterUtils";

// The posts of one day
export function PostsDayPage() {
  const { date } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { can } = usePermission();
  const canCreate = can("posts.create");
  const filters = usePostsFilterParams();
  const day = parsePostsDayDateParam(date);

  // Fetch the posts of this day, and the projects for the filters
  const posts = useQuery({
    queryKey: QUERY_KEYS.POSTS_LIST(date, date),
    queryFn: () => fetchPosts({ from: date, to: date }),
    enabled: day !== null,
  });
  const projects = useQuery({ queryKey: QUERY_KEYS.SM_PROJECTS, queryFn: fetchProjects, enabled: can("projects.read") });
  const error = posts.error ?? projects.error;

  const back = { to: buildPostsPath(day ?? undefined, searchParams), label: "Back to posts" };

  if (!day) {
    return (
      <PageContent>
        <PageHeader heading="Posts" back={back} />
        <ErrorBanner message="This day does not exist. Pick one in the calendar of Posts." />
      </PageContent>
    );
  }

  const addPath = buildAddPostsPath({ date: day, returnToDay: true });

  return (
    <PageContent>
      <PageHeader
        heading={format(day, "EEE, MMM\u00a0d,\u00a0yyyy")}
        description="Every post that is planned for this day."
        back={back}
        oneSmallAction
        actions={
          <PermissionButton permission="posts.create" variant="accent" asChild>
            <Link to={addPath}>
              <Plus aria-hidden="true" />
              Add posts
            </Link>
          </PermissionButton>
        }
      />

      {error ? (
        <ErrorBanner message={error.message} onRetry={() => [posts, projects].forEach((query) => query.isError && void query.refetch())} />
      ) : null}

      {posts.isLoadingError || projects.isLoadingError ? null : (
        <PostsTable
          title="Posts of this day"
          emptyPicture={filters.activeCount > 0 ? "nothing-found" : "free-day"}
          emptyMessage={filters.activeCount > 0 ? "No posts match these filters." : "Nothing is planned for this day."}
          emptyAction={canCreate ? { label: "Add posts", onClick: () => navigate(addPath) } : undefined}
          posts={filterPostsByScope(posts.data ?? [], projects.data ?? [], filters)}
          isLoading={posts.isPending || projects.isLoading}
          isOneDay
          actions={<PostsFilters projects={projects.data ?? []} filters={filters} />}
        />
      )}
    </PageContent>
  );
}
