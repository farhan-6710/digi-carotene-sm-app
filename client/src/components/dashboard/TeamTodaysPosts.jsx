import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";

import { TodaysPostRow } from "@/components/dashboard/TodaysPostRow";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { TEAM_DASHBOARD_LIST_MAX_HEIGHT, TODAYS_POSTS_LIMIT } from "@/constants/dashboard/teamDashboard";
import { POSTS_MANAGEMENT_PATH } from "@/constants/routes/postsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { cn } from "@/lib/utils";
import { fetchTodayPosts } from "@/services/posts/postsService";
import { buildTodaysPosts } from "@/utils/dashboard/todaysPosts";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";

// The posts planned for today, those that still need work first
export function TeamTodaysPosts() {
  // Fetch the posts of today. The day is in the key, so tomorrow starts with a new list
  const posts = useQuery({
    queryKey: QUERY_KEYS.TODAYS_POSTS(serializeUrlDate(new Date())),
    queryFn: fetchTodayPosts,
  });
  const rows = buildTodaysPosts(posts.data ?? []).slice(0, TODAYS_POSTS_LIMIT);

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
      <div className="flex items-center justify-between">
        <div className="text-sm font-semibold text-foreground">Today&apos;s to be posted</div>
        <Link to={POSTS_MANAGEMENT_PATH} className="text-sm font-medium text-primary hover:underline">
          View posts <span aria-hidden="true">↗</span>
        </Link>
      </div>

      {posts.error ? (
        <div className="mt-4">
          <ErrorBanner message={posts.error.message} onRetry={() => void posts.refetch()} />
        </div>
      ) : null}

      {posts.isPending ? (
        <RowsSkeleton rows={3} />
      ) : posts.isLoadingError ? null : rows.length === 0 ? (
        <p className="mt-4 py-6 text-center text-sm text-muted-foreground">No posts to be posted today.</p>
      ) : (
        <div className={cn("mt-4 space-y-3 overflow-y-auto pr-1", TEAM_DASHBOARD_LIST_MAX_HEIGHT)}>
          {rows.map((row) => (
            <TodaysPostRow key={row.id} row={row} />
          ))}
        </div>
      )}
    </div>
  );
}
