import { useQuery } from "@tanstack/react-query";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { StatsCards } from "@/components/shared/StatsCards";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchClients } from "@/services/clients/clientsService";
import { fetchAllPosts } from "@/services/posts/postsService";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { buildMonthNumbers } from "@/utils/today/monthNumbers";

// How many posts and late posts there are, and with hasPeopleNumbers also team members and active clients.
// When a list fails, only its cards have no number
export function MonthNumbers({ period, hasPeopleNumbers }) {
  // Fetch everything that is counted
  const teamMembers = useQuery({ queryKey: QUERY_KEYS.TEAM_MEMBERS, queryFn: fetchTeamMembers, enabled: hasPeopleNumbers });
  const clients = useQuery({ queryKey: QUERY_KEYS.CLIENTS, queryFn: fetchClients, enabled: hasPeopleNumbers });
  const posts = useQuery({ queryKey: QUERY_KEYS.ALL_POSTS, queryFn: fetchAllPosts });

  const lists = [teamMembers, clients, posts];
  const cards = buildMonthNumbers({ teamMembers: teamMembers.data, clients: clients.data, posts: posts.data, period });
  const failed = lists.filter((list) => list.isError);
  const retry = () => failed.forEach((list) => void list.refetch());

  return (
    <>
      {failed.length > 0 ? <ErrorBanner message={failed[0].error.message} onRetry={retry} /> : null}
      <StatsCards
        cards={hasPeopleNumbers ? cards : cards.filter((card) => card.id.endsWith("posts"))}
        isLoading={lists.some((list) => list.isLoading)}
      />
    </>
  );
}
