import { AddProjectPostButton } from "@/components/projects/AddProjectPostButton";
import { ProjectPostsTable } from "@/components/projects/ProjectPostsTable";
import { buildPostDetailPath } from "@/constants/routes/postsRoutes";
import { usePeriod } from "@/hooks/shared/usePeriod";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { filterPostsByDateRange } from "@/utils/analytics/analyticsFilterUtils";
import { nextPostsFirst } from "@/utils/projects/nextPostsFirst";

// The posts of a social media project in the chosen period, the next one on top. A row opens the post
export function ProjectPostsSection({ project, posts }) {
  const { can } = usePermissions();
  const { range, periodProps } = usePeriod();
  const shownPosts = range ? filterPostsByDateRange(posts, range) : posts;

  return (
    // relative: on a phone "Add post" stands in the corner, next to the title of the table
    <div className="relative">
      <ProjectPostsTable
        posts={nextPostsFirst(shownPosts)}
        canDelete={can("posts.delete")}
        getPostPath={buildPostDetailPath}
        periodProps={periodProps}
        addButton={
          <AddProjectPostButton project={project} size="sm" className="absolute top-2.5 right-4 sm:hidden" />
        }
      />
    </div>
  );
}
