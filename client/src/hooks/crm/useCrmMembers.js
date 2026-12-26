import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { can } from "@/utils/shared/permissions";

const NO_MEMBERS = [];

// The team members for every owner, assignee and attendee picker of the CRM, and their names.
// owners: whose role lets them see leads
export function useCrmMembers() {
  // Fetch the team members using the team members API
  const query = useQuery({ queryKey: QUERY_KEYS.TEAM_MEMBERS, queryFn: () => fetchTeamMembers() });
  const members = query.data ?? NO_MEMBERS;

  // Pages build their lists from these, so they stay the same until the members change
  const lists = useMemo(() => {
    const names = new Map(members.map((member) => [member.id, member.member_name]));
    const owners = members.filter((member) => can(member.role, "leads.read"));
    return {
      members,
      owners,
      ownerOptions: owners.map((member) => ({ value: member.id, label: member.member_name })),
      memberOptions: members.map((member) => ({ value: member.id, label: member.member_name })),
      memberName: (id) => (id ? (names.get(id) ?? "Unknown") : "—"),
    };
  }, [members]);

  return {
    ...lists,
    isLoading: query.isPending,
    isLoadingError: query.isLoadingError,
    error: query.error?.message ?? null,
    reload: query.refetch,
  };
}
