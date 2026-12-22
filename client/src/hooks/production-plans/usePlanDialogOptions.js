import { useCallback, useMemo } from "react";

import { fetchClients } from "@/services/clients/clientsService";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { useFetch } from "@/hooks/shared/useFetch";

/** Client and team member choices for the plan dialog. */
export function usePlanDialogOptions() {
  const { data: clients, isLoading: isClientsLoading } = useFetch(fetchClients, []);
  const loadTeamMembers = useCallback(() => fetchTeamMembers(), []);
  const { data: teamMembers, isLoading: isTeamLoading } = useFetch(loadTeamMembers, []);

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
