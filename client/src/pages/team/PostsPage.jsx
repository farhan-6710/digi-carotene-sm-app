import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router";

import { PageLayout } from "@/components/layout/PageLayout";
import { AllDatesPostsTable } from "@/components/posts/AllDatesPostsTable";
import { MonthPosts } from "@/components/posts/MonthPosts";
import { PostsCalendarToolbar } from "@/components/posts/PostsCalendarToolbar";
import { PostsFilters } from "@/components/posts/PostsFilters";
import { Button } from "@/components/ui/button";
import { POSTS_ALL_DATES_VIEWS } from "@/constants/posts/calendar";
import { buildAddPostsPath, buildPostsDayPath } from "@/constants/routes/postsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePostsFilterParams } from "@/hooks/posts/usePostsFilterParams";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { fetchPosts } from "@/services/posts/postsService";
import { getMonthDays } from "@/utils/posts/monthDays";
import { fetchProjects } from "@/services/projects/projectsService";
import {
  buildPostsDateSearchParams,
  parsePostsDateFromSearchParams,
  parsePostsListDateRange,
  POSTS_SHOW_PARAM,
  setPostsListDateRange,
} from "@/utils/posts/postsManagementUrlParams";

// The posts of a month, as a calendar or as a list of days. Or the late posts and those with changes, of all dates
export function PostsPage() {
  const navigate = useNavigate();
  const { can } = usePermissions();
  const [searchParams, setSearchParams] = useSearchParams();
  const [listView, setListView] = useState(false);
  const [show, setShow] = useUrlParam(POSTS_SHOW_PARAM, "", POSTS_ALL_DATES_VIEWS);
  const filters = usePostsFilterParams();
  const listRange = parsePostsListDateRange(searchParams);

  // The day in the address decides the month. Without one, it is today
  const dateInAddress = parsePostsDateFromSearchParams(searchParams);
  const selectedDate = dateInAddress ?? new Date();
  const year = selectedDate.getFullYear();
  const month = selectedDate.getMonth() + 1;
  const { from, to } = getMonthDays(year, month);

  const selectDate = (date) => setSearchParams(buildPostsDateSearchParams(date, searchParams), { replace: true });

  // Put today in the address when it has no day yet
  useEffect(() => {
    if (dateInAddress) return;
    setSearchParams(buildPostsDateSearchParams(new Date(), searchParams), { replace: true });
  }, [dateInAddress, searchParams, setSearchParams]);

  // Fetch the posts of this month, and the projects for the filters
  const posts = useQuery({ queryKey: QUERY_KEYS.POSTS_LIST(from, to), queryFn: () => fetchPosts({ from, to }) });
  const projects = useQuery({ queryKey: QUERY_KEYS.SM_PROJECTS, queryFn: fetchProjects });

  const changeView = (view) => {
    setListView(view === "list");
    setShow(POSTS_ALL_DATES_VIEWS.includes(view) ? view : "");
  };

  const changeListRange = (range) => {
    const next = new URLSearchParams(searchParams);
    setPostsListDateRange(next, range);
    setSearchParams(next, { replace: true });
  };

  const openDay = (date) => {
    selectDate(date); // so "Back" returns to it
    navigate(buildPostsDayPath(date, searchParams));
  };

  return (
    <PageLayout
      heading="Posts"
      description="Browse the content calendar by month. Open any day to review its posts, or open a post for full details."
      error={(posts.error ?? projects.error)?.message}
      onRetry={() => void Promise.all([posts.refetch(), projects.refetch()])}
      actions={
        can("posts.create") ? (
          <Button asChild>
            <Link to={buildAddPostsPath({ date: new Date() })}>
              <Plus aria-hidden="true" />
              Add Post
            </Link>
          </Button>
        ) : null
      }
    >
      <div className="flex flex-col gap-3">
        <PostsCalendarToolbar
          view={show || (listView ? "list" : "calendar")}
          onViewChange={changeView}
          hasMonth={!show}
          year={year}
          month={month}
          onMonthSelect={selectDate}
        />
        <PostsFilters projects={projects.data ?? []} filters={filters} listView={listView && !show} listRange={listRange} onListRangeChange={changeListRange} />
      </div>

      {show ? <AllDatesPostsTable show={show} projects={projects.data ?? []} filters={filters} /> : null}
      {show || posts.isLoadingError || projects.isLoadingError ? null : (
        <MonthPosts
          year={year}
          month={month}
          selectedDate={selectedDate}
          posts={posts.data ?? []}
          projects={projects.data ?? []}
          filters={filters}
          listView={listView}
          listRange={listRange}
          isLoading={posts.isPending || projects.isPending}
          onOpenDay={openDay}
        />
      )}
    </PageLayout>
  );
}
