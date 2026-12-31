import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";

import { PostsFilters } from "@/components/posts/PostsFilters";
import { PostsListPeriod } from "@/components/posts/PostsListPeriod";
import { PostsTable } from "@/components/posts/PostsTable";
import { PostsCalendar } from "@/components/posts-calendar/PostsCalendar";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { FadeIn } from "@/components/shared/FadeIn";
import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { CALENDAR_VIEWS, POSTS_VIEWS } from "@/constants/posts/postsViews";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { fetchPosts } from "@/services/posts/postsService";
import { buildMonthDays, toMonthDay } from "@/utils/posts/postsCalendar";
import { toListRange } from "@/utils/posts/listPeriod";
import { getMonthDays } from "@/utils/posts/monthDays";
import { filterPostsByScope } from "@/utils/posts/filterPosts";
import {
  buildPostsDateSearchParams,
  parsePostsDateFromSearchParams,
  parsePostsListDateRange,
  POSTS_VIEW_PARAM,
  setPostsListDateRange,
} from "@/utils/posts/postsUrlParams";
import { toIsoDay } from "@/utils/shared/isoDay";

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
  if (isList && listRange) [from, to] = [listRange.from, listRange.to].map(toIsoDay);
  if (!isList) [from, to] = [monthDays[0], monthDays.at(-1)].map(toIsoDay);

  // Fetch the posts of these days using the posts API
  const posts = useQuery({ queryKey: QUERY_KEYS.POSTS_LIST(from, to), queryFn: () => fetchPosts({ from, to }) });
  const shownPosts = filterPostsByScope(posts.data ?? [], projects, filters);
  const isLoading = posts.isPending || isLoadingProjects;
  const canShowPosts = !posts.isLoadingError;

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
      {/* Calendar or list first, so the switch never moves. The list also has its month or dates; the calendar has its own arrows */}
      <FadeIn kind="heading" className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <ViewSwitch
          label="View"
          items={POSTS_VIEWS}
          value={isList ? "list" : "calendar"}
          onChange={(id) => setView(id === "list" ? "list" : "month")}
        />
        {isList ? (
          <PostsListPeriod
            year={year}
            month={month}
            onMonthChange={changeMonth}
            listRange={listRange}
            onListRangeChange={(period) => changeListRange(toListRange(period))}
          />
        ) : null}
        <div className="ml-auto">
          <PostsFilters projects={projects} filters={filters} size="default" />
        </div>
      </FadeIn>

      {posts.error ? <ErrorBanner message={posts.error.message} onRetry={() => void posts.refetch()} /> : null}
      {canShowPosts && isList ? (
        <PostsTable
          title="Posts"
          emptyPicture={filters.activeCount > 0 ? "nothing-found" : "no-posts"}
          emptyMessage={filters.activeCount > 0 ? "No posts match these filters." : "Nothing is planned on these days."}
          posts={shownPosts}
          isLoading={isLoading}
          contentOf={`${from} ${to}`}
        />
      ) : null}
      {canShowPosts && !isList ? (
        <PostsCalendar
          view={view}
          onViewChange={setView}
          selectedDate={selectedDate}
          onSelectDate={selectDate}
          posts={shownPosts}
          isLoading={isLoading}
        />
      ) : null}
    </div>
  );
}
