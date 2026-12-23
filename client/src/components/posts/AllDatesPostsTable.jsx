import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";

import { PostStatusMenu } from "@/components/dashboard/PostStatusMenu";
import { DataTable } from "@/components/shared/DataTable";
import { DataTableRow } from "@/components/shared/DataTableRow";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { ALL_DATES_POSTS_TABLE } from "@/constants/posts/allDatesPostsTable";
import { statusLabels } from "@/constants/posts/postsManagement";
import { POST_STEPS } from "@/constants/posts/postSteps";
import { buildPostDetailPath } from "@/constants/routes/postsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { fetchTodaysPosts } from "@/services/dashboard/dashboardService";
import { getAllDatesPosts } from "@/utils/posts/allDatesPosts";
import { filterPostsByScope } from "@/utils/posts/postsFilterUtils";
import { stopRowClick } from "@/utils/shared/stopRowClick";
import { parseUrlDateParam, serializeUrlDate } from "@/utils/shared/urlDateParams";

// The late posts, or those with changes to make, whatever their date. The oldest first.
// show: "late" or "changes". filters: from usePostsFilterParams
export function AllDatesPostsTable({ show, projects, filters }) {
  const canUpdate = usePermissions().can("posts.update");
  const { gridClass, columns, texts } = ALL_DATES_POSTS_TABLE;

  // Fetch the same posts as the Dashboard, so the numbers are the same
  const day = serializeUrlDate(new Date());
  const posts = useQuery({ queryKey: QUERY_KEYS.TODAYS_POSTS(day), queryFn: fetchTodaysPosts });
  const shownPosts = filterPostsByScope(getAllDatesPosts(posts.data ?? [], show), projects, {
    clientIds: filters.selectedClientIds,
    projectIds: filters.selectedProjectIds,
    status: filters.statusFilter,
  });

  return (
    <>
      {posts.error ? <ErrorBanner message={posts.error.message} onRetry={() => void posts.refetch()} /> : null}
      {posts.isLoadingError ? null : (
        <DataTable
          key={show}
          {...texts[show]}
          gridClass={gridClass}
          columns={columns}
          isLoading={posts.isPending}
          isEmpty={shownPosts.length === 0}
          count={shownPosts.length}
        >
          {shownPosts.map((post) => (
            <DataTableRow
              key={post.id}
              to={buildPostDetailPath(post.id)}
              className={`grid items-center gap-4 px-4 py-3 sm:px-5 ${gridClass}`}
            >
              <p className="font-semibold">{post.post_title?.trim() || "Post without a title"}</p>
              <p className="text-muted-foreground">
                {[post.project_name, post.client_name].filter(Boolean).join(" · ")}
              </p>
              <p className="text-muted-foreground">
                {format(parseUrlDateParam(post.to_be_posted_date), "MMM d, yyyy")}
                {post.to_be_posted_time ? `, ${post.to_be_posted_time}` : ""}
              </p>
              <div>
                {canUpdate ? (
                  <span onClick={stopRowClick} onKeyDown={stopRowClick}>
                    <PostStatusMenu post={post} />
                  </span>
                ) : (
                  <StatusLabel label={statusLabels[post.status]} {...POST_STEPS[post.status]} />
                )}
              </div>
            </DataTableRow>
          ))}
        </DataTable>
      )}
    </>
  );
}
