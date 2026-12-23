import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";

import { PostsFilters } from "@/components/posts/PostsFilters";
import { PostsMonth } from "@/components/posts/PostsMonth";
import { PostsScheduleToolbar } from "@/components/posts/PostsScheduleToolbar";
import { PostsTable } from "@/components/posts/PostsTable";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { POSTS_VIEWS } from "@/constants/posts/postsViews";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { fetchPosts } from "@/services/posts/postsService";
import { toListRange, toMonthDay } from "@/utils/posts/listPeriod";
import { getMonthDays } from "@/utils/posts/monthDays";
import { filterPostsByScope } from "@/utils/posts/postsFilterUtils";
import {
  buildPostsDateSearchParams,
  parsePostsDateFromSearchParams,
  parsePostsListDateRange,
  POSTS_VIEW_PARAM,
  setPostsListDateRange,
} from "@/utils/posts/postsManagementUrlParams";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";

const VIEW_IDS = POSTS_VIEWS.map((view) => view.id);

// The posts of a month as a calendar or a list. The list can also show a week or own dates.
// filters: from usePostsFilterParams
export function PostsSchedule({ projects, isLoadingProjects, filters }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [view, setView] = useUrlParam(POSTS_VIEW_PARAM, "calendar", VIEW_IDS);

  // The day in the address decides the month. Without one, it is today
  const selectedDate = parsePostsDateFromSearchParams(searchParams) ?? new Date();
  const year = selectedDate.getFullYear();
  const month = selectedDate.getMonth() + 1;

  // The days to load: the month, or the dates chosen for the list
  const listRange = parsePostsListDateRange(searchParams);
  const { from, to } =
    view === "list" && listRange
      ? { from: serializeUrlDate(listRange.from), to: serializeUrlDate(listRange.to) }
      : getMonthDays(year, month);

  // Fetch the posts of these days using the posts API
  const posts = useQuery({ queryKey: QUERY_KEYS.POSTS_LIST(from, to), queryFn: () => fetchPosts({ from, to }) });
  const shownPosts = filterPostsByScope(posts.data ?? [], projects, filters);
  const isLoading = posts.isPending || isLoadingProjects;

  const changeListRange = (range) => {
    const next = new URLSearchParams(searchParams);
    setPostsListDateRange(next, range);
    setSearchParams(next, { replace: true });
  };
  const selectDate = (date) => setSearchParams(buildPostsDateSearchParams(date, searchParams), { replace: true });
  const changeMonth = (nextYear, nextMonth) => {
    const next = buildPostsDateSearchParams(toMonthDay(nextYear, nextMonth), searchParams);
    setPostsListDateRange(next, null);
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="space-y-4">
      <PostsScheduleToolbar
        view={view}
        onViewChange={setView}
        year={year}
        month={month}
        onMonthChange={changeMonth}
        listRange={listRange}
        onListRangeChange={(period) => changeListRange(toListRange(period))}
        filters={<PostsFilters projects={projects} filters={filters} size="default" />}
      />

      {posts.error ? <ErrorBanner message={posts.error.message} onRetry={() => void posts.refetch()} /> : null}
      {posts.isLoadingError ? null : view === "list" ? (
        <PostsTable
          title="Posts"
          emptyMessage={filters.activeCount > 0 ? "No posts match these filters." : "Nothing is planned on these days."}
          posts={shownPosts}
          isLoading={isLoading}
        />
      ) : (
        <PostsMonth
          year={year}
          month={month}
          selectedDate={selectedDate}
          onSelectDate={selectDate}
          posts={shownPosts}
          isLoading={isLoading}
        />
      )}
    </div>
  );
}
