import { useQuery } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchTeamMembers } from "@/services/team/teamMembersService";

// The name of a team member whose id is known, such as the reviewer of a task. Undefined until it is loaded
export function useMemberName(memberId) {
  // Fetch the team members, only when there is a name to find
  const membersQuery = useQuery({
    queryKey: QUERY_KEYS.TEAM_MEMBERS,
    queryFn: fetchTeamMembers,
    enabled: Boolean(memberId),
  });
  return membersQuery.data?.find((member) => member.id === memberId)?.member_name;
}
