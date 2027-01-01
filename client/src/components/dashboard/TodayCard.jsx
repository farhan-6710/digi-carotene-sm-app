import { useQuery } from "@tanstack/react-query";
import { CalendarDays } from "lucide-react";

import { DashboardCard } from "@/components/dashboard/DashboardCard";
import { TodayRow } from "@/components/dashboard/TodayRow";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePermission } from "@/hooks/shared/usePermission";
import { fetchTodaysPosts, fetchTodaysShoots } from "@/services/dashboard/dashboardService";
import { fetchFollowUps } from "@/services/follow-ups/followUpsService";
import { fetchNeedsAttention } from "@/services/tasks/tasksService";
import { buildTodaysRows } from "@/utils/dashboard/todaysRows";
import { toIsoDay } from "@/utils/shared/isoDay";

// People leave this page open all day, so it loads again when they come back to it
const AGAIN_ON_RETURN = { refetchOnWindowFocus: true };

// What happens today by time: posts, shoots, meetings and tasks
export function TodayCard() {
  const { teamMemberId } = useAuth();
  const { can } = usePermission();
  const canUpdatePost = (post) => can("posts.update", post);
  const person = {
    memberId: teamMemberId,
    canApprovePosts: can("posts.approve"),
    canUpdatePost,
    canOpenPlans: can("productionPlans.read"),
  };
  const day = toIsoDay(new Date());

  // Fetch what the role may see, the same lists as "Needs attention". The day is in the key, so tomorrow starts with new lists
  const posts = useQuery({ queryKey: QUERY_KEYS.TODAYS_POSTS(day), queryFn: fetchTodaysPosts, enabled: can("posts.read"), ...AGAIN_ON_RETURN });
  const shoots = useQuery({ queryKey: QUERY_KEYS.TODAYS_SHOOTS(day), queryFn: fetchTodaysShoots, enabled: can("shoots.read"), ...AGAIN_ON_RETURN });
  const sales = useQuery({ queryKey: QUERY_KEYS.FOLLOW_UPS(null, null), queryFn: () => fetchFollowUps(null, null), enabled: can("leads.read"), ...AGAIN_ON_RETURN });
  const tasks = useQuery({ queryKey: QUERY_KEYS.NEEDS_ATTENTION, queryFn: fetchNeedsAttention, enabled: can("tasks.read"), ...AGAIN_ON_RETURN });

  const rows = buildTodaysRows(
    { posts: posts.data, shoots: shoots.data, meetings: sales.data?.meetings, tasks: tasks.data },
    person,
  );

  return (
    <DashboardCard
      icon={CalendarDays}
      title="Today"
      count={rows.length}
      parts={[
        { name: "posts", query: posts },
        { name: "shoots", query: shoots },
        { name: "meetings", query: sales },
        { name: "tasks", query: tasks },
      ]}
      rows={rows}
      renderRow={(row) => <TodayRow key={`${row.kind}-${row.id}`} row={row} canUpdatePost={canUpdatePost} />}
      emptyPicture="free-day"
      empty="Nothing more is planned for today."
    />
  );
}
