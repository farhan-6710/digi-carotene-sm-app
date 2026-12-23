import { useQuery } from "@tanstack/react-query";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { StatsCards } from "@/components/shared/StatsCards";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { fetchClients } from "@/services/clients/clientsService";
import { fetchLeadCounts } from "@/services/crm/leadCountsService";
import { fetchTodaysPlans } from "@/services/dashboard/dashboardService";
import { fetchNeedsAttention } from "@/services/tasks/tasksService";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { buildDashboardNumbers } from "@/utils/dashboard/dashboardNumbers";
import { isAdminOrManagerRole } from "@/utils/shared/rbac";

// The four numbers at the top of the Dashboard: people and leads for an admin, people and own work for a manager,
// only the own work for everyone else. When a list fails, only its cards have no number
export function DashboardNumbers() {
  const { teamMemberId } = useAuth();
  const { role, can } = usePermissions();
  const canSeePeople = isAdminOrManagerRole(role);
  const canReadLeads = can("crm.read");

  // Fetch everything that is counted
  const teamMembers = useQuery({ queryKey: QUERY_KEYS.TEAM_MEMBERS, queryFn: fetchTeamMembers, enabled: canSeePeople });
  const clients = useQuery({ queryKey: QUERY_KEYS.CLIENTS, queryFn: fetchClients, enabled: canSeePeople });
  const leadCounts = useQuery({
    queryKey: QUERY_KEYS.LEADS_COUNTS,
    queryFn: fetchLeadCounts,
    enabled: canReadLeads && Boolean(teamMemberId),
  });
  const tasks = useQuery({ queryKey: QUERY_KEYS.NEEDS_ATTENTION, queryFn: fetchNeedsAttention, enabled: !canReadLeads });
  const plans = useQuery({ queryKey: QUERY_KEYS.TODAYS_PLANS, queryFn: fetchTodaysPlans, enabled: !canReadLeads });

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
  );
  const { people, leads, openTasks, dueToday, toReview, shoots } = numbers;

  let cards = [openTasks, dueToday, toReview, shoots];
  if (canSeePeople) cards = [...people, openTasks, shoots];
  if (canReadLeads) cards = [...people, ...leads];

  // The icons are teal and orange in turns
  const colouredCards = cards.map((card, index) => ({ ...card, iconColor: index % 2 === 0 ? "teal" : "orange" }));

  const failed = lists.filter((list) => list.isError);
  const retry = () => failed.forEach((list) => void list.refetch());

  return (
    <>
      {failed.length > 0 ? <ErrorBanner message={failed[0].error.message} onRetry={retry} /> : null}
      <StatsCards cards={colouredCards} isLoading={lists.some((list) => list.isLoading)} />
    </>
  );
}
