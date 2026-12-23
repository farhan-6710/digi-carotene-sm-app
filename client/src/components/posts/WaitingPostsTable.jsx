import { useQuery } from "@tanstack/react-query";

import { PostsFilters } from "@/components/posts/PostsFilters";
import { PostsTable } from "@/components/posts/PostsTable";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { WAITING_POSTS_TEXTS } from "@/constants/posts/postsTable";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchTodaysPosts } from "@/services/dashboard/dashboardService";
import { getAllDatesPosts } from "@/utils/posts/allDatesPosts";
import { filterPostsByScope } from "@/utils/posts/postsFilterUtils";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";

// The late posts, or those with changes to make, whatever their date. show: "late" or "changes"
export function WaitingPostsTable({ show, projects, isLoadingProjects, filters }) {
  // Fetch the same posts as the Dashboard, so the numbers are the same
  const day = serializeUrlDate(new Date());
  const posts = useQuery({ queryKey: QUERY_KEYS.TODAYS_POSTS(day), queryFn: fetchTodaysPosts });
  const { emptyMessage, ...texts } = WAITING_POSTS_TEXTS[show];

  return (
    <div className="space-y-4">
      {posts.error ? <ErrorBanner message={posts.error.message} onRetry={() => void posts.refetch()} /> : null}
      {posts.isLoadingError ? null : (
        <PostsTable
          {...texts}
          emptyPicture={filters.activeCount > 0 ? "nothing-found" : "all-caught-up"}
          emptyMessage={filters.activeCount > 0 ? "No posts match these filters." : emptyMessage}
          posts={filterPostsByScope(getAllDatesPosts(posts.data ?? [], show), projects, filters)}
          isLoading={posts.isPending || isLoadingProjects}
          actions={<PostsFilters projects={projects} filters={filters} />}
        />
      )}
    </div>
  );
}
