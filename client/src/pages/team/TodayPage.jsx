import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";

import { PageLayout } from "@/components/layout/PageLayout";
import { NeedsYou } from "@/components/today/NeedsYou";
import { NextShoots } from "@/components/today/NextShoots";
import { ThisMonth } from "@/components/today/ThisMonth";
import { YourDay } from "@/components/today/YourDay";
import { TodoList } from "@/components/todos/TodoList";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { fetchToday } from "@/services/crm/todayService";
import { fetchPostApprovals } from "@/services/posts/postApprovalsService";
import { fetchNeedsAttention } from "@/services/tasks/tasksService";
import { fetchTodaysPlans, fetchTodaysPosts, fetchTodaysShoots } from "@/services/today/todayService";
import { isAdminOrManagerRole } from "@/utils/shared/rbac";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";
import { buildNeedsYou } from "@/utils/today/needsYou";
import { buildYourDay } from "@/utils/today/yourDay";

// People leave this page open all day, so it loads again when they come back to it
const AGAIN_ON_RETURN = { refetchOnWindowFocus: true };

// The first page of the team portal: what needs you, your day, your to-dos. Each part loads and fails on its own
export function TodayPage() {
  const { teamMemberId } = useAuth();
  const { role, can } = usePermissions();
  const isApprover = isAdminOrManagerRole(role);
  const canUpdatePosts = can("posts.update");
  const day = serializeUrlDate(new Date());

  // Fetch everything at the same time. The day is in the key, so tomorrow starts with new lists
  const approvals = useQuery({
    queryKey: QUERY_KEYS.NOTIFICATIONS_APPROVALS,
    queryFn: fetchPostApprovals,
    ...AGAIN_ON_RETURN,
  });
  const tasks = useQuery({ queryKey: QUERY_KEYS.NEEDS_ATTENTION, queryFn: fetchNeedsAttention, ...AGAIN_ON_RETURN });
  const posts = useQuery({ queryKey: QUERY_KEYS.TODAYS_POSTS(day), queryFn: fetchTodaysPosts, ...AGAIN_ON_RETURN });
  const plans = useQuery({ queryKey: QUERY_KEYS.TODAYS_PLANS, queryFn: fetchTodaysPlans, ...AGAIN_ON_RETURN });
  const shoots = useQuery({ queryKey: QUERY_KEYS.TODAYS_SHOOTS(day), queryFn: fetchTodaysShoots, ...AGAIN_ON_RETURN });

  // The follow-ups and meetings of everyone, only for a role that may read the CRM
  const sales = useQuery({
    queryKey: QUERY_KEYS.TODAY(null, null),
    queryFn: () => fetchToday(null, null),
    enabled: can("crm.read"),
    ...AGAIN_ON_RETURN,
  });

  const person = { memberId: teamMemberId, isApprover, canUpdatePosts };
  const needsYou = buildNeedsYou(
    {
      approvals: approvals.data,
      tasks: tasks.data,
      posts: posts.data,
      plans: plans.data,
      followUps: sales.data?.overdue,
    },
    person,
  );
  const yourDay = buildYourDay(
    { posts: posts.data, shoots: shoots.data, meetings: sales.data?.meetings, tasks: tasks.data },
    person,
  );

  return (
    <PageLayout heading="Today" description={format(new Date(), "EEEE, MMMM d")}>
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-5">
          <NeedsYou
            rows={needsYou}
            parts={[
              { name: "approvals", query: approvals },
              { name: "tasks", query: tasks },
              { name: "posts", query: posts },
              { name: "production plans", query: plans },
              { name: "follow-ups", query: sales },
            ]}
          />
          <YourDay
            rows={yourDay}
            canUpdatePosts={canUpdatePosts}
            parts={[
              { name: "posts", query: posts },
              { name: "shoots", query: shoots },
              { name: "meetings", query: sales },
              { name: "tasks", query: tasks },
            ]}
          />
          <NextShoots plans={plans.data ?? []} />
        </div>
        <TodoList isOnToday />
      </div>
      <ThisMonth isApprover={isApprover} />
    </PageLayout>
  );
}
