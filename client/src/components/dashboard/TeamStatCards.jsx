import { useQuery } from "@tanstack/react-query";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { StatsCards } from "@/components/shared/StatsCards";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchClients } from "@/services/clients/clientsService";
import { fetchAllPosts } from "@/services/posts/postsService";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { buildTeamStatCards } from "@/utils/dashboard/teamStatCards";

// How many team members, active clients, posts and due posts there are.
// When a list fails, only its cards have no number
export function TeamStatCards({ period }) {
  // Fetch everything that is counted
  const teamMembers = useQuery({ queryKey: QUERY_KEYS.TEAM_MEMBERS, queryFn: fetchTeamMembers });
  const clients = useQuery({ queryKey: QUERY_KEYS.CLIENTS, queryFn: fetchClients });
  const posts = useQuery({ queryKey: QUERY_KEYS.ALL_POSTS, queryFn: fetchAllPosts });

  const lists = [teamMembers, clients, posts];
  const failed = lists.filter((list) => list.isError);
  const retry = () => failed.forEach((list) => void list.refetch());

  return (
    <>
      {failed.length > 0 ? <ErrorBanner message={failed[0].error.message} onRetry={retry} /> : null}
      <StatsCards
        cards={buildTeamStatCards({ teamMembers: teamMembers.data, clients: clients.data, posts: posts.data, period })}
        isLoading={lists.some((list) => list.isPending)}
      />
    </>
  );
}
