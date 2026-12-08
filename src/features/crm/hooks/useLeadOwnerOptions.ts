import { useCallback, useMemo } from "react";

import type { TeamMember } from "@/features/team-management/types/types";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { useFetch } from "@/shared/hooks/useFetch";
import { LEAD_OWNER_ROLES } from "@/shared/constants/crmRoleAccess";

/** Admin / Sales Manager / Sales Executive members for owner pickers and rule members. */
export function useLeadOwnerOptions() {
  const load = useCallback(() => fetchTeamMembers(), []);
  const { data: members, isLoading, error, reload } = useFetch<TeamMember[]>(load, []);

  const options = useMemo(
    () =>
      members
        .filter((member) => LEAD_OWNER_ROLES.includes(member.team_role))
        .map((member) => ({
          value: member.id,
          label: member.on_leave ? `${member.member_name} (on leave)` : member.member_name,
        })),
    [members],
  );

  const memberName = useCallback(
    (id: string) => members.find((member) => member.id === id)?.member_name,
    [members],
  );

  return { members, options, memberName, isLoading, error, reload };
}
