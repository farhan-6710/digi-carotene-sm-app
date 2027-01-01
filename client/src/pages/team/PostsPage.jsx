import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { Link } from "react-router";

import { PageLayout } from "@/components/layout/PageLayout";
import { PostsSchedule } from "@/components/posts/PostsSchedule";
import { PostsTabs } from "@/components/posts/PostsTabs";
import { WaitingPostsTable } from "@/components/posts/WaitingPostsTable";
import { PermissionButton } from "@/components/shared/PermissionButton";
import { WAITING_POSTS } from "@/constants/posts/postsViews";
import { ADD_POSTS_PATH } from "@/constants/routes/postsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePostsFilterParams } from "@/hooks/posts/usePostsFilterParams";
import { usePermission } from "@/hooks/shared/usePermission";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { fetchProjects } from "@/services/projects/projectsService";
import { POSTS_SHOW_PARAM } from "@/utils/posts/postsUrlParams";

// Posts: the schedule of a month, or the late posts and those with changes to make, of all dates
export function PostsPage() {
  const { can } = usePermission();
  const [show] = useUrlParam(POSTS_SHOW_PARAM, "", WAITING_POSTS);
  const filters = usePostsFilterParams();

  // Fetch the projects for the filters
  const canReadProjects = can("projects.read");
  const projects = useQuery({ queryKey: QUERY_KEYS.SM_PROJECTS, queryFn: fetchProjects, enabled: canReadProjects });
  const canShowPosts = !projects.isLoadingError;
  const listProps = { projects: projects.data ?? [], isLoadingProjects: projects.isLoading, filters };

  return (
    <PageLayout
      heading="Posts"
      description="See when each post goes out, and what is left to do."
      tabs={<PostsTabs activeId={show || "schedule"} projects={canReadProjects ? projects.data : []} filters={filters} />}
      error={projects.error?.message}
      onRetry={() => void projects.refetch()}
      actions={
        <PermissionButton permission="posts.create" variant="primary" asChild>
          <Link to={ADD_POSTS_PATH}>
            <Plus aria-hidden="true" />
            Add posts
          </Link>
        </PermissionButton>
      }
    >
      <div>
        {canShowPosts && show ? <WaitingPostsTable key={show} show={show} {...listProps} /> : null}
        {canShowPosts && !show ? <PostsSchedule {...listProps} /> : null}
      </div>
    </PageLayout>
  );
}
