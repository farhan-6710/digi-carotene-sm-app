import { useCallback, useMemo } from "react";

import type { TeamMember } from "@/features/team-management/types/types";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { useFetch } from "@/shared/hooks/useFetch";
import { LEAD_OWNER_ROLES } from "@/shared/constants/crmRoleAccess";

const EMPTY: TeamMember[] = [];

/** Team roster for owner / assignee / attendee pickers and author names. */
export function useCrmMembers() {
  const load = useCallback(() => fetchTeamMembers(), []);
  const { data: members, isLoading } = useFetch(load, EMPTY);

  return useMemo(() => {
    const names = new Map(members.map((member) => [member.id, member.member_name]));
    const owners = members.filter((member) => LEAD_OWNER_ROLES.includes(member.team_role));
    return {
      members,
      owners,
      ownerOptions: owners.map((member) => ({ value: member.id, label: member.member_name })),
      memberOptions: members.map((member) => ({ value: member.id, label: member.member_name })),
      memberName: (id: string | null | undefined) => (id ? (names.get(id) ?? "Unknown") : "—"),
      isLoading,
    };
  }, [members, isLoading]);
}
