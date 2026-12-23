import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";

import { PostsFilters } from "@/components/posts/PostsFilters";
import { PostsScheduleToolbar } from "@/components/posts/PostsScheduleToolbar";
import { PostsTable } from "@/components/posts/PostsTable";
import { PostsCalendar } from "@/components/posts-calendar/PostsCalendar";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { CALENDAR_VIEWS } from "@/constants/posts/postsViews";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { fetchPosts } from "@/services/posts/postsService";
import { buildMonthDays } from "@/utils/posts/calendarUtils";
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

const VIEW_IDS = ["list", ...CALENDAR_VIEWS.map((view) => view.id)];

// The posts as a calendar by month, week or day, or as a list of a month, a week or own dates.
// filters: from usePostsFilterParams
export function PostsSchedule({ projects, isLoadingProjects, filters }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [view, setView] = useUrlParam(POSTS_VIEW_PARAM, "month", VIEW_IDS);
  const isList = view === "list";

  // The day in the address decides the month, week and day. Without one, it is today
  const selectedDate = parsePostsDateFromSearchParams(searchParams) ?? new Date();
  const year = selectedDate.getFullYear();
  const month = selectedDate.getMonth() + 1;

  // The days to load. The calendar always loads the weeks around the month, so another view opens at once
  const listRange = parsePostsListDateRange(searchParams);
  const monthDays = buildMonthDays(selectedDate);
  let { from, to } = getMonthDays(year, month);
  if (isList && listRange) [from, to] = [listRange.from, listRange.to].map(serializeUrlDate);
  if (!isList) [from, to] = [monthDays[0], monthDays.at(-1)].map(serializeUrlDate);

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
        isList={isList}
        onIsListChange={(nextIsList) => setView(nextIsList ? "list" : "month")}
        year={year}
        month={month}
        onMonthChange={changeMonth}
        listRange={listRange}
        onListRangeChange={(period) => changeListRange(toListRange(period))}
        filters={<PostsFilters projects={projects} filters={filters} size="default" />}
      />

      {posts.error ? <ErrorBanner message={posts.error.message} onRetry={() => void posts.refetch()} /> : null}
      {posts.isLoadingError ? null : isList ? (
        <PostsTable
          title="Posts"
          emptyPicture={filters.activeCount > 0 ? "nothing-found" : "no-posts"}
          emptyMessage={filters.activeCount > 0 ? "No posts match these filters." : "Nothing is planned on these days."}
          posts={shownPosts}
          isLoading={isLoading}
          contentOf={`${from} ${to}`}
        />
      ) : (
        <PostsCalendar
          view={view}
          onViewChange={setView}
          selectedDate={selectedDate}
          onSelectDate={selectDate}
          posts={shownPosts}
          isLoading={isLoading}
        />
      )}
    </div>
  );
}
