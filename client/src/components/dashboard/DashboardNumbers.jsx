import { useQuery } from "@tanstack/react-query";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { StatsCards } from "@/components/shared/StatsCards";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { fetchClients } from "@/services/clients/clientsService";
import { fetchLeadCounts } from "@/services/crm/leadCountsService";
import { fetchAllPosts } from "@/services/posts/postsService";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { buildDashboardNumbers } from "@/utils/dashboard/dashboardNumbers";
import { isAdminOrManagerRole } from "@/utils/shared/rbac";

// The number cards of the Dashboard. Everyone sees the posts, admins and managers also the people, and roles that may read
// the CRM also the leads. When a list fails, only its cards have no number
export function DashboardNumbers({ period }) {
  const { teamMemberId } = useAuth();
  const { role, can } = usePermissions();
  const canSeePeople = isAdminOrManagerRole(role);
  const canReadLeads = can("crm.read");

  // Fetch everything that is counted
  const teamMembers = useQuery({ queryKey: QUERY_KEYS.TEAM_MEMBERS, queryFn: fetchTeamMembers, enabled: canSeePeople });
  const clients = useQuery({ queryKey: QUERY_KEYS.CLIENTS, queryFn: fetchClients, enabled: canSeePeople });
  const posts = useQuery({ queryKey: QUERY_KEYS.ALL_POSTS, queryFn: fetchAllPosts });
  const leadCounts = useQuery({
    queryKey: QUERY_KEYS.LEADS_COUNTS,
    queryFn: fetchLeadCounts,
    enabled: canReadLeads && Boolean(teamMemberId),
  });

  const lists = [teamMembers, clients, posts, leadCounts];
  const cards = buildDashboardNumbers({
    teamMembers: teamMembers.data,
    clients: clients.data,
    posts: posts.data,
    leadCounts: leadCounts.data,
    period,
  });
  const failed = lists.filter((list) => list.isError);
  const retry = () => failed.forEach((list) => void list.refetch());

  return (
    <>
      {failed.length > 0 ? <ErrorBanner message={failed[0].error.message} onRetry={retry} /> : null}
      <StatsCards
        cards={[...(canSeePeople ? cards.people : []), ...cards.posts, ...(canReadLeads ? cards.leads : [])]}
        isLoading={lists.some((list) => list.isLoading)}
      />
    </>
  );
}
