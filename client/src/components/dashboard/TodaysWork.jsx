import { useQuery } from "@tanstack/react-query";

import { NeedsAttention } from "@/components/dashboard/NeedsAttention";
import { PostsOnTime } from "@/components/dashboard/PostsOnTime";
import { TodayCard } from "@/components/dashboard/TodayCard";
import { TodoList } from "@/components/todos/TodoList";
import { DASHBOARD_ROW_CLASS } from "@/constants/dashboard/dashboard";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePlanPerson } from "@/hooks/production-plans/usePlanPerson";
import { usePermission } from "@/hooks/shared/usePermission";
import { fetchFollowUps } from "@/services/crm/followUpsService";
import { fetchTodaysPlans, fetchTodaysPosts, fetchTodaysShoots } from "@/services/dashboard/dashboardService";
import { fetchPostApprovals } from "@/services/posts/postApprovalsService";
import { fetchNeedsAttention } from "@/services/tasks/tasksService";
import { getNeedsAttentionRows } from "@/utils/dashboard/needsAttention";
import { buildTodaysRows } from "@/utils/dashboard/todaysRows";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";

// People leave this page open all day, so it loads again when they come back to it
const AGAIN_ON_RETURN = { refetchOnWindowFocus: true };

// The chart and today by time, below it what needs attention and your to-dos. On a phone the work comes first and the chart last
export function TodaysWork() {
  const { can } = usePermission();
  const canReadPosts = can("posts.read");
  const canApprovePosts = can("posts.approve");
  const canUpdatePost = (post) => can("posts.update", post);
  const person = { ...usePlanPerson(), canApprovePosts, canUpdatePost, canOpenPlans: can("productionPlans.read") };
  const day = serializeUrlDate(new Date());

  // Fetch everything of the pages that the role opens, at the same time. The day is in the key, so tomorrow starts with new lists
  const approvals = useQuery({
    queryKey: QUERY_KEYS.POST_APPROVALS_LIST,
    queryFn: fetchPostApprovals,
    enabled: canApprovePosts,
    ...AGAIN_ON_RETURN,
  });
  const tasks = useQuery({
    queryKey: QUERY_KEYS.NEEDS_ATTENTION,
    queryFn: fetchNeedsAttention,
    enabled: can("tasks.read"),
    ...AGAIN_ON_RETURN,
  });
  const posts = useQuery({
    queryKey: QUERY_KEYS.TODAYS_POSTS(day),
    queryFn: fetchTodaysPosts,
    enabled: canReadPosts,
    ...AGAIN_ON_RETURN,
  });
  const plans = useQuery({
    queryKey: QUERY_KEYS.TODAYS_PLANS,
    queryFn: fetchTodaysPlans,
    enabled: can("productionPlans.read"),
    ...AGAIN_ON_RETURN,
  });
  const shoots = useQuery({
    queryKey: QUERY_KEYS.TODAYS_SHOOTS(day),
    queryFn: fetchTodaysShoots,
    enabled: can("shoots.read"),
    ...AGAIN_ON_RETURN,
  });
  // The follow-ups and meetings of everyone whose leads this person may see
  const sales = useQuery({
    queryKey: QUERY_KEYS.TODAY(null, null),
    queryFn: () => fetchFollowUps(null, null),
    enabled: can("leads.read"),
    ...AGAIN_ON_RETURN,
  });

  const needsAttentionRows = getNeedsAttentionRows(
    {
      approvals: approvals.data,
      tasks: tasks.data,
      posts: posts.data,
      plans: plans.data,
      followUps: sales.data?.overdue,
    },
    person,
  );
  const todaysRows = buildTodaysRows(
    { posts: posts.data, shoots: shoots.data, meetings: sales.data?.meetings, tasks: tasks.data },
    person,
  );

  return (
    <div className={DASHBOARD_ROW_CLASS}>
      {canReadPosts ? (
        <div className="min-w-0 max-lg:order-last">
          <PostsOnTime />
        </div>
      ) : null}
      <TodayCard
        rows={todaysRows}
        canUpdatePost={canUpdatePost}
        parts={[
          { name: "posts", query: posts },
          { name: "shoots", query: shoots },
          { name: "meetings", query: sales },
          { name: "tasks", query: tasks },
        ]}
      />
      <div className="min-w-0 max-lg:order-first">
        <NeedsAttention
          rows={needsAttentionRows}
          parts={[
            { name: "approvals", query: approvals },
            { name: "tasks", query: tasks },
            { name: "posts", query: posts },
            { name: "production plans", query: plans },
            { name: "follow-ups", query: sales },
          ]}
        />
      </div>
      <TodoList isOnDashboard />
    </div>
  );
}
