import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BellRing } from "lucide-react";

import { DashboardCard } from "@/components/dashboard/DashboardCard";
import { NeedsAttentionRow } from "@/components/dashboard/NeedsAttentionRow";
import { PostStatusMenu } from "@/components/posts/PostStatusMenu";
import { PostApprovalRow } from "@/components/posts/PostApprovalRow";
import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePlanPerson } from "@/hooks/production-plans/usePlanPerson";
import { usePermission } from "@/hooks/shared/usePermission";
import { fetchTodaysPlans, fetchTodaysPosts } from "@/services/dashboard/dashboardService";
import { fetchFollowUps } from "@/services/follow-ups/followUpsService";
import { fetchPostApprovals } from "@/services/posts/postApprovalsService";
import { fetchNeedsAttention } from "@/services/tasks/tasksService";
import { countByArea, getNeedsAttentionRows } from "@/utils/dashboard/needsAttention";
import { toIsoDay } from "@/utils/shared/isoDay";

// People leave this page open all day, so it loads again when they come back to it
const AGAIN_ON_RETURN = { refetchOnWindowFocus: true };

// One row with the button that solves it: approve, change the status, or open the page where it is done.
// A row for many things of one kind opens the list of exactly those
function renderRow(row) {
  if (row.request) return <PostApprovalRow key={row.id} request={row.request} />;
  return (
    <NeedsAttentionRow key={`${row.kind}-${row.id}`} {...row}>
      {row.post ? <PostStatusMenu post={row.post} /> : null}
    </NeedsAttentionRow>
  );
}

// Everything that waits for the person looking, the most urgent first. Who does different kinds of work can look at one
// kind at a time
export function NeedsAttention() {
  const [chosenArea, setChosenArea] = useState("all");
  const { can } = usePermission();
  const person = {
    ...usePlanPerson(),
    canApprovePosts: can("posts.approve"),
    canUpdatePost: (post) => can("posts.update", post),
  };

  // Fetch everything of the pages that the role opens, at the same time
  const approvals = useQuery({ queryKey: QUERY_KEYS.POST_APPROVALS_LIST, queryFn: fetchPostApprovals, enabled: person.canApprovePosts, ...AGAIN_ON_RETURN });
  const tasks = useQuery({ queryKey: QUERY_KEYS.NEEDS_ATTENTION, queryFn: fetchNeedsAttention, enabled: can("tasks.read"), ...AGAIN_ON_RETURN });
  const plans = useQuery({ queryKey: QUERY_KEYS.TODAYS_PLANS, queryFn: fetchTodaysPlans, enabled: can("productionPlans.read"), ...AGAIN_ON_RETURN });
  // The day is in the key, so tomorrow starts with a new list
  const posts = useQuery({ queryKey: QUERY_KEYS.TODAYS_POSTS(toIsoDay(new Date())), queryFn: fetchTodaysPosts, enabled: can("posts.read"), ...AGAIN_ON_RETURN });
  // The follow-ups of everyone whose leads this person may see
  const sales = useQuery({ queryKey: QUERY_KEYS.FOLLOW_UPS(null, null), queryFn: () => fetchFollowUps(null, null), enabled: can("leads.read"), ...AGAIN_ON_RETURN });

  const rows = getNeedsAttentionRows(
    { approvals: approvals.data, tasks: tasks.data, posts: posts.data, plans: plans.data, followUps: sales.data?.overdue },
    person,
  );
  const areas = countByArea(rows);
  // The last thing of an area is done: show all again
  const area = areas.some(({ id }) => id === chosenArea) ? chosenArea : "all";

  return (
    <DashboardCard
      icon={BellRing}
      title="Needs attention"
      count={areas.reduce((total, { count }) => total + count, 0)}
      link={
        areas.length > 1 ? (
          <ViewSwitch label="Work type" items={[{ id: "all", label: "All" }, ...areas]} value={area} onChange={setChosenArea} />
        ) : null
      }
      parts={[
        { name: "approvals", query: approvals },
        { name: "tasks", query: tasks },
        { name: "posts", query: posts },
        { name: "production plans", query: plans },
        { name: "follow-ups", query: sales },
      ]}
      rows={area === "all" ? rows : rows.filter((row) => row.area === area)}
      resetKey={area}
      renderRow={renderRow}
      emptyPicture="all-caught-up"
      empty={
        <>
          <span className="font-semibold text-foreground">Nothing waits for you.</span> You are up to date.
        </>
      }
    />
  );
}
