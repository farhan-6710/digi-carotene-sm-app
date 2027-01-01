import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { NumberPicture } from "@/components/dashboard/NumberPicture";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { StatsCards } from "@/components/shared/StatsCards";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePermission } from "@/hooks/shared/usePermission";
import { fetchClients } from "@/services/clients/clientsService";
import { fetchLeadCounts } from "@/services/leads/leadCountsService";
import { fetchLeads } from "@/services/leads/leadsService";
import { fetchTodaysPlans } from "@/services/dashboard/dashboardService";
import { fetchNeedsAttention } from "@/services/tasks/tasksService";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { buildDashboardNumbers, chooseNumberCards } from "@/utils/dashboard/dashboardNumbers";
import { buildNumberPictures } from "@/utils/dashboard/numberPictures";
import { getDaysBefore } from "@/utils/dashboard/numbersPeriod";

// Up to four numbers at the top of the Dashboard: the team, clients and leads first, then the own work, only of pages that
// the role opens, each with a small picture of what it is made of. When a list fails, only its cards have no number.
// period, range: from usePeriod
export function DashboardNumbers({ period, range }) {
  const { teamMemberId } = useAuth();
  const { can, getScope } = usePermission();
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
  // Every lead, only for the pictures. The cards show their numbers before it is there
  const leads = useQuery({ queryKey: QUERY_KEYS.LEADS_LIST, queryFn: fetchLeads, enabled: shows("newLeads", "lateFollowUps") });
  const tasks = useQuery({
    queryKey: QUERY_KEYS.NEEDS_ATTENTION,
    queryFn: fetchNeedsAttention,
    enabled: shows("openTasks", "dueToday", "toReview"),
  });
  const plans = useQuery({ queryKey: QUERY_KEYS.TODAYS_PLANS, queryFn: fetchTodaysPlans, enabled: shows("shoots") });

  const lists = [teamMembers, clients, leadCounts, tasks, plans];
  const data = {
    teamMembers: teamMembers.data,
    clients: clients.data,
    leadCounts: leadCounts.data,
    // Who sees only their own leads also gets those without an owner, and the numbers do not count them
    leads: getScope("leads.read") === "own" ? leads.data?.filter((lead) => lead.owner_id === teamMemberId) : leads.data,
    tasks: tasks.data,
    plans: plans.data,
  };
  const numbers = buildDashboardNumbers(data, teamMemberId, { period, range });
  const pictures = buildNumberPictures(data, teamMemberId, range);
  const isLoading = lists.some((list) => list.isLoading);
  const cards = names.map((name) => ({
    ...numbers[name],
    // While its list loads the picture shimmers. When the list failed there is none
    picture: pictures[name] || isLoading || leads.isLoading ? <NumberPicture picture={pictures[name]} /> : null,
  }));

  const failed = [...lists, leads].filter((list) => list.isError);
  const retry = () => failed.forEach((list) => void list.refetch());

  if (names.length === 0) return null;

  return (
    <>
      {failed.length > 0 ? <ErrorBanner message={failed[0].error.message} onRetry={retry} /> : null}
      <StatsCards cards={cards} isLoading={isLoading} />
    </>
  );
}
