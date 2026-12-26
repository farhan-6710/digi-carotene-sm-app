import { ProjectPostsTable } from "@/components/projects/ProjectPostsTable";
import { buildPostDetailPath } from "@/constants/routes/postsRoutes";
import { usePeriod } from "@/hooks/shared/usePeriod";
import { usePermission } from "@/hooks/shared/usePermission";
import { filterPostsByDateRange } from "@/utils/posts/filterPostsByDateRange";
import { nextPostsFirst } from "@/utils/projects/nextPostsFirst";

// The posts of a social media project in the chosen period, the next one on top. A row opens the post
export function ProjectPostsSection({ posts }) {
  const { can } = usePermission();
  const { range, periodProps } = usePeriod();
  const shownPosts = range ? filterPostsByDateRange(posts, range) : posts;

  return (
    <ProjectPostsTable
      posts={nextPostsFirst(shownPosts)}
      canDelete={can("posts.delete") ? (post) => can("posts.delete", post) : undefined}
      getPostPath={buildPostDetailPath}
      periodProps={periodProps}
    />
  );
}
