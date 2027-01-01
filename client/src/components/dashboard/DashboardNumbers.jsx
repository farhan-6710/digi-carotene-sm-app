import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { subMonths } from "date-fns";

import { NumberPicture } from "@/components/dashboard/NumberPicture";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { StatsCards } from "@/components/shared/StatsCards";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePermission } from "@/hooks/shared/usePermission";
import { fetchClients } from "@/services/clients/clientsService";
import { fetchTodaysPlans, fetchTodaysPosts } from "@/services/dashboard/dashboardService";
import { fetchFollowUps } from "@/services/follow-ups/followUpsService";
import { fetchLeadCounts } from "@/services/leads/leadCountsService";
import { fetchLeads } from "@/services/leads/leadsService";
import { fetchPosts } from "@/services/posts/postsService";
import { fetchNeedsAttention, fetchTasks } from "@/services/tasks/tasksService";
import { buildDashboardNumbers, chooseNumberCards } from "@/utils/dashboard/dashboardNumbers";
import { getDaysBefore } from "@/utils/dashboard/numbersPeriod";
import { toIsoDay } from "@/utils/shared/isoDay";
import { getDaysOfMonth } from "@/utils/projects/monthProgress";

// Up to four numbers at the top of the Dashboard, each with a picture of what it is made of: the posts, tasks and leads of
// the agency first, then the own work. Only of pages that the role opens. When a list fails, only its cards have no number.
// period, range: from usePeriod, for the new leads
export function DashboardNumbers({ period, range }) {
  const { teamMemberId } = useAuth();
  const { can, getScope } = usePermission();
  const names = chooseNumberCards(can, getScope);
  const shows = (...cards) => cards.some((name) => names.includes(name));
  const month = getDaysOfMonth(new Date());
  const monthBefore = getDaysOfMonth(subMonths(new Date(), 1));

  // Fetch only what the shown cards count. The cards below use most of the same lists, and those load once
  const posts = useQuery({ queryKey: QUERY_KEYS.REPORT_POSTS(month.from, month.to), queryFn: () => fetchPosts(month), enabled: shows("posts") });
  const postsBefore = useQuery({ queryKey: QUERY_KEYS.REPORT_POSTS(monthBefore.from, monthBefore.to), queryFn: () => fetchPosts(monthBefore), enabled: shows("posts") });
  // The same list as "Needs attention", so both say the same number of late posts
  const todaysPosts = useQuery({ queryKey: QUERY_KEYS.TODAYS_POSTS(toIsoDay(new Date())), queryFn: fetchTodaysPosts, enabled: shows("posts") });
  const allTasks = useQuery({ queryKey: QUERY_KEYS.ALL_TASKS, queryFn: fetchTasks, enabled: shows("allTasks") });
  const myTasks = useQuery({ queryKey: QUERY_KEYS.NEEDS_ATTENTION, queryFn: fetchNeedsAttention, enabled: shows("myTasks", "toReview") });
  const leadCounts = useQuery({
    queryKey: QUERY_KEYS.LEADS_COUNTS(range),
    queryFn: () => fetchLeadCounts(range, getDaysBefore(range)),
    placeholderData: keepPreviousData, // the card stays while another period loads
    enabled: shows("newLeads"),
  });
  const leads = useQuery({ queryKey: QUERY_KEYS.LEADS_LIST, queryFn: fetchLeads, enabled: shows("newLeads", "followUps") });
  const followUps = useQuery({ queryKey: QUERY_KEYS.FOLLOW_UPS(null, null), queryFn: () => fetchFollowUps(null, null), enabled: shows("followUps") });
  const plans = useQuery({ queryKey: QUERY_KEYS.TODAYS_PLANS, queryFn: fetchTodaysPlans, enabled: shows("shoots") });
  const clients = useQuery({ queryKey: QUERY_KEYS.CLIENTS, queryFn: fetchClients, enabled: shows("clients") });

  const data = {
    posts: posts.data,
    postsBefore: postsBefore.data,
    todaysPosts: todaysPosts.data,
    allTasks: allTasks.data,
    myTasks: myTasks.data,
    leadCounts: leadCounts.data,
    // Who sees only their own leads also gets those without an owner, and the numbers do not count them
    leads: getScope("leads.read") === "own" ? leads.data?.filter((lead) => lead.owner_id === teamMemberId) : leads.data,
    followUps: followUps.data,
    plans: plans.data,
    clients: clients.data,
  };
  const numbers = buildDashboardNumbers(data, teamMemberId, { period, range });
  const lists = [posts, postsBefore, todaysPosts, allTasks, myTasks, leadCounts, leads, followUps, plans, clients];
  const isLoading = lists.some((list) => list.isLoading);
  const cards = names.map((name) => {
    const { parts, trend, ...card } = numbers[name];
    const hasPicture = parts || trend || isLoading; // not when its list failed
    return { ...card, picture: hasPicture ? <NumberPicture parts={parts} trend={trend} /> : null };
  });

  const failed = lists.filter((list) => list.isError);
  const retry = () => failed.forEach((list) => void list.refetch());

  if (names.length === 0) return null;

  return (
    <>
      {failed.length > 0 ? <ErrorBanner message={failed[0].error.message} onRetry={retry} /> : null}
      <StatsCards cards={cards} isLoading={isLoading} />
    </>
  );
}
