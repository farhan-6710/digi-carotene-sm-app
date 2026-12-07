import { useCallback, useMemo } from "react";

import { useClientsQuery } from "@/features/clients-management/hooks/useClientsQuery";
import type { TeamMember } from "@/features/team-management/types/types";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { useFetch } from "@/shared/hooks/useFetch";

/** Client and team member choices for the plan dialog. */
export function usePlanDialogOptions() {
  const { clients, isLoading: isClientsLoading } = useClientsQuery();
  const loadTeamMembers = useCallback(() => fetchTeamMembers(), []);
  const { data: teamMembers, isLoading: isTeamLoading } = useFetch<TeamMember[]>(loadTeamMembers, []);

  const clientOptions = useMemo(
    () => clients.map((client) => ({ value: client.id, label: client.client_name })),
    [clients],
  );
  const teamMemberOptions = useMemo(
    () => teamMembers.map((member) => ({ value: member.id, label: member.member_name })),
    [teamMembers],
  );

  return { clientOptions, isClientsLoading, teamMemberOptions, isTeamLoading };
}
