import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";

import { PageTabs } from "@/components/shared/PageTabs";
import { POSTS_PATH } from "@/constants/routes/postsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchTodaysPosts } from "@/services/dashboard/dashboardService";
import { getAllDatesPosts } from "@/utils/posts/allDatesPosts";
import { filterPostsByScope } from "@/utils/posts/postsFilterUtils";
import { POSTS_SHOW_PARAM, setPostsStatusParam } from "@/utils/posts/postsManagementUrlParams";
import { POST_STATUS_SELECT_ALL } from "@/constants/posts/postStatusSelect";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";

// The parts of Posts: the schedule, the late posts and the changes to make, the last two with their number.
// The chosen clients and projects stay, the status does not. filters: from usePostsFilterParams
export function PostsTabs({ activeId, projects, filters }) {
  const [searchParams] = useSearchParams();

  // Fetch the same posts as the Dashboard, so the numbers are the same
  const day = serializeUrlDate(new Date());
  const posts = useQuery({ queryKey: QUERY_KEYS.TODAYS_POSTS(day), queryFn: fetchTodaysPosts });
  const scope = { clientIds: filters.clientIds, projectIds: filters.projectIds };
  const withNumber = (label, show) =>
    posts.data && projects ? `${label} (${filterPostsByScope(getAllDatesPosts(posts.data, show), projects, scope).length})` : label;

  const pathTo = (show) => {
    const params = new URLSearchParams(searchParams);
    setPostsStatusParam(params, POST_STATUS_SELECT_ALL);
    if (show) params.set(POSTS_SHOW_PARAM, show);
    else params.delete(POSTS_SHOW_PARAM);
    return `${POSTS_PATH}?${params}`;
  };

  return (
    <PageTabs
      label="Parts of Posts"
      activeId={activeId}
      items={[
        { id: "schedule", label: "Schedule", to: pathTo(null) },
        { id: "late", label: withNumber("Late", "late"), to: pathTo("late") },
        { id: "changes", label: withNumber("Changes to make", "changes"), to: pathTo("changes") },
      ]}
    />
  );
}
