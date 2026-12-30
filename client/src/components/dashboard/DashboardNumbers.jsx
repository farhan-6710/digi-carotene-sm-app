import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { StatsCards } from "@/components/shared/StatsCards";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePermission } from "@/hooks/shared/usePermission";
import { fetchClients } from "@/services/clients/clientsService";
import { fetchLeadCounts } from "@/services/leads/leadCountsService";
import { fetchTodaysPlans } from "@/services/dashboard/dashboardService";
import { fetchNeedsAttention } from "@/services/tasks/tasksService";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { buildDashboardNumbers, chooseNumberCards } from "@/utils/dashboard/dashboardNumbers";
import { getDaysBefore } from "@/utils/dashboard/numbersPeriod";

// Up to four numbers at the top of the Dashboard: the team, clients and leads first, then the own work, only of pages that
// the role opens. When a list fails, only its cards have no number.
// period, range: from usePeriod
export function DashboardNumbers({ period, range }) {
  const { teamMemberId } = useAuth();
  const { can } = usePermission();
  const names = chooseNumberCards(can);
  const shows = (...cards) => cards.some((name) => names.includes(name));

  // Fetch only what the shown cards count
  const teamMembers = useQuery({ queryKey: QUERY_KEYS.TEAM_MEMBERS, queryFn: fetchTeamMembers, enabled: shows("teamMembers") });
  const clients = useQuery({ queryKey: QUERY_KEYS.CLIENTS, queryFn: fetchClients, enabled: shows("clients") });
  const leadCounts = useQuery({
    queryKey: QUERY_KEYS.LEADS_COUNTS(range),
    queryFn: () => fetchLeadCounts(range, getDaysBefore(range)),
    placeholderData: keepPreviousData, // the cards stay while another period loads
    enabled: shows("newLeads", "lateFollowUps"),
  });
  const tasks = useQuery({
    queryKey: QUERY_KEYS.NEEDS_ATTENTION,
    queryFn: fetchNeedsAttention,
    enabled: shows("openTasks", "dueToday", "toReview"),
  });
  const plans = useQuery({ queryKey: QUERY_KEYS.TODAYS_PLANS, queryFn: fetchTodaysPlans, enabled: shows("shoots") });

  const lists = [teamMembers, clients, leadCounts, tasks, plans];
  const numbers = buildDashboardNumbers(
    {
      teamMembers: teamMembers.data,
      clients: clients.data,
      leadCounts: leadCounts.data,
      tasks: tasks.data,
      plans: plans.data,
    },
    teamMemberId,
    { period, range },
  );

  const failed = lists.filter((list) => list.isError);
  const retry = () => failed.forEach((list) => void list.refetch());

  if (names.length === 0) return null;

  return (
    <>
      {failed.length > 0 ? <ErrorBanner message={failed[0].error.message} onRetry={retry} /> : null}
      <StatsCards cards={names.map((name) => numbers[name])} isLoading={lists.some((list) => list.isLoading)} />
    </>
  );
}
