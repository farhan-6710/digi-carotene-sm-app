import { useNavigate } from "react-router";

import { PostsCalendar } from "@/components/posts/PostsCalendar";
import { PostsDaysListTable } from "@/components/posts/PostsDaysListTable";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { buildPostDetailPath } from "@/constants/routes/postsRoutes";
import { groupPostsByDate } from "@/utils/posts/groupPostsByDate";
import { filterPostsByScope } from "@/utils/posts/postsFilterUtils";

// The posts of one month, as a calendar or as a list of its days. filters: from usePostsFilterParams
export function MonthPosts({
  year,
  month,
  selectedDate,
  posts,
  projects,
  filters,
  listView,
  listRange,
  isLoading,
  onOpenDay,
}) {
  const navigate = useNavigate();
  const postsByDate = groupPostsByDate(
    filterPostsByScope(posts, projects, {
      clientIds: filters.selectedClientIds,
      projectIds: filters.selectedProjectIds,
      status: filters.statusFilter,
    }),
  );

  if (listView) {
    return (
      <PostsDaysListTable year={year} month={month} isLoading={isLoading} listRange={listRange} postsByDate={postsByDate} />
    );
  }

  const calendar = (
    <PostsCalendar
      year={year}
      month={month}
      selectedDate={selectedDate}
      postsByDate={postsByDate}
      onOpenDay={onOpenDay}
      onOpenPost={(postId) => navigate(buildPostDetailPath(postId))}
    />
  );
  return isLoading ? <LoadingSkeleton>{calendar}</LoadingSkeleton> : calendar;
}
