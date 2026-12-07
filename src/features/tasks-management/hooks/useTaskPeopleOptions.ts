import { useMemo } from "react";

import type { UseTaskPeopleOptionsInput } from "@/features/tasks-management/types/taskSelects";
import {
  encodeTaskAssignee,
  parseTaskAssignee,
} from "@/features/tasks-management/utils/taskAssigneeUtils";
import { fetchClients } from "@/services/clients/clientsService";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { useLazyEntityList } from "@/shared/hooks/useLazyEntityList";

/** Scoped teammate + client MultiSelect options for task assignees/deps. */
export function useTaskPeopleOptions(input: UseTaskPeopleOptionsInput) {
  const {
    items: members,
    isLoading: membersLoading,
    handleOpenChange: onMembersOpen,
  } = useLazyEntityList(fetchTeamMembers, { preload: input.preload });
  const {
    items: clients,
    isLoading: clientsLoading,
    handleOpenChange: onClientsOpen,
  } = useLazyEntityList(fetchClients, { preload: input.preload });

  const hasScope = input.allowedMemberIds !== null;
  const isLoading = membersLoading || clientsLoading;

  const options = useMemo(() => {
    if (!hasScope) return [];

    const memberIdSet = new Set(input.allowedMemberIds);
    const clientIdSet = new Set<string>();
    if (input.allowedClientId) clientIdSet.add(input.allowedClientId);
    for (const id of input.allowedClientIds ?? []) {
      if (id) clientIdSet.add(id);
    }

    for (const key of input.value) {
      const parsed = parseTaskAssignee(key);
      if (!parsed) continue;
      if (parsed.kind === "team") memberIdSet.add(parsed.id);
      else clientIdSet.add(parsed.id);
    }

    const teamOptions = members
      .filter((member) => memberIdSet.has(member.id))
      .map((member) => ({
        value: encodeTaskAssignee("team", member.id),
        label: member.member_name,
      }));

    const clientOptions = clients
      .filter((client) => client.is_active && clientIdSet.has(client.id))
      .map((client) => ({
        value: encodeTaskAssignee("client", client.id),
        label: `${client.client_name} (client)`,
      }));

    return [...teamOptions, ...clientOptions];
  }, [
    clients,
    hasScope,
    input.allowedClientId,
    input.allowedClientIds,
    input.allowedMemberIds,
    input.value,
    members,
  ]);

  const handleOpenChange = (nextOpen: boolean) => {
    onMembersOpen(nextOpen);
    onClientsOpen(nextOpen);
  };

  return { options, isLoading, hasScope, handleOpenChange };
}
