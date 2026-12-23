import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { Link } from "react-router";

import { PageLayout } from "@/components/layout/PageLayout";
import { PostsSchedule } from "@/components/posts/PostsSchedule";
import { PostsTabs } from "@/components/posts/PostsTabs";
import { WaitingPostsTable } from "@/components/posts/WaitingPostsTable";
import { Button } from "@/components/ui/button";
import { WAITING_POSTS } from "@/constants/posts/postsViews";
import { ADD_POSTS_PATH } from "@/constants/routes/postsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePostsFilterParams } from "@/hooks/posts/usePostsFilterParams";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { fetchProjects } from "@/services/projects/projectsService";
import { POSTS_SHOW_PARAM } from "@/utils/posts/postsManagementUrlParams";

// Posts: the schedule of a month, or the late posts and those with changes to make, of all dates
export function PostsPage() {
  const { can } = usePermissions();
  const [show] = useUrlParam(POSTS_SHOW_PARAM, "", WAITING_POSTS);
  const filters = usePostsFilterParams();

  // Fetch the projects for the filters
  const projects = useQuery({ queryKey: QUERY_KEYS.SM_PROJECTS, queryFn: fetchProjects });
  const listProps = { projects: projects.data ?? [], isLoadingProjects: projects.isPending, filters };

  return (
    <PageLayout
      heading="Posts"
      description="What goes out when, and what is left to do."
      tabs={<PostsTabs activeId={show || "schedule"} projects={projects.data} filters={filters} />}
      error={projects.error?.message}
      onRetry={() => void projects.refetch()}
      actions={
        can("posts.create") ? (
          <Button variant="accent" asChild>
            <Link to={ADD_POSTS_PATH}>
              <Plus aria-hidden="true" />
              Add posts
            </Link>
          </Button>
        ) : null
      }
    >
      {/* At least as high as the screen: a short list must not scroll the page back and move the tabs */}
      <div className="min-h-dvh">
        {projects.isLoadingError ? null : show ? (
          <WaitingPostsTable key={show} show={show} {...listProps} />
        ) : (
          <PostsSchedule {...listProps} />
        )}
      </div>
    </PageLayout>
  );
}
