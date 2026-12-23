import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router";

import { PageLayout } from "@/components/layout/PageLayout";
import { PostsCalendar } from "@/components/posts/PostsCalendar";
import { PostsCalendarToolbar } from "@/components/posts/PostsCalendarToolbar";
import { PostsDaysListTable } from "@/components/posts/PostsDaysListTable";
import { PostsFilters } from "@/components/posts/PostsFilters";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { Button } from "@/components/ui/button";
import { buildAddPostsPath, buildPostDetailPath, buildPostsDayPath } from "@/constants/routes/postsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePostsFilterParams } from "@/hooks/posts/usePostsFilterParams";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { fetchPosts } from "@/services/posts/postsService";
import { getMonthDays } from "@/utils/posts/monthDays";
import { fetchProjects } from "@/services/projects/projectsService";
import { groupPostsByDate } from "@/utils/posts/groupPostsByDate";
import { filterPostsByScope } from "@/utils/posts/postsFilterUtils";
import {
  buildPostsDateSearchParams,
  parsePostsDateFromSearchParams,
  parsePostsListDateRange,
  setPostsListDateRange,
} from "@/utils/posts/postsManagementUrlParams";

// The Postings Calendar: the posts of a month, as a calendar or as a list of days
export function PostsManagementPage() {
  const navigate = useNavigate();
  const { can } = usePermissions();
  const [searchParams, setSearchParams] = useSearchParams();
  const [listView, setListView] = useState(false);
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
  const isLoading = posts.isPending || projects.isPending;

  const changeListRange = (range) => {
    const next = new URLSearchParams(searchParams);
    setPostsListDateRange(next, range);
    setSearchParams(next, { replace: true });
  };

  // Keep the day in the address, so "Back" returns to it
  const openDay = (date) => {
    selectDate(date);
    navigate(buildPostsDayPath(date, searchParams));
  };

  const postsByDate = groupPostsByDate(
    filterPostsByScope(posts.data ?? [], projects.data ?? [], {
      clientIds: filters.selectedClientIds,
      projectIds: filters.selectedProjectIds,
      status: filters.statusFilter,
    }),
  );
  const calendar = (
    <PostsCalendar
      year={year}
      month={month}
      selectedDate={selectedDate}
      postsByDate={postsByDate}
      onOpenDay={openDay}
      onOpenPost={(postId) => navigate(buildPostDetailPath(postId))}
    />
  );
  const list = (
    <PostsDaysListTable year={year} month={month} isLoading={isLoading} listRange={listRange} postsByDate={postsByDate} />
  );

  return (
    <PageLayout
      heading="Postings Calendar"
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
        <PostsCalendarToolbar listView={listView} onListViewChange={setListView} year={year} month={month} onMonthSelect={selectDate} />
        <PostsFilters projects={projects.data ?? []} filters={filters} listView={listView} listRange={listRange} onListRangeChange={changeListRange} />
      </div>

      {posts.isLoadingError || projects.isLoadingError ? null : listView ? list : isLoading ? <LoadingSkeleton>{calendar}</LoadingSkeleton> : calendar}
    </PageLayout>
  );
}
