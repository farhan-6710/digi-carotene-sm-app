import { useMemo } from "react";

import type { UseTaskPeopleOptionsInput } from "@/features/tasks-management/types/taskSelects";
import {
  encodeTaskAssignee,
  parseTaskAssignee,
} from "@/features/tasks-management/utils/taskAssigneeUtils";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { useLazyEntityList } from "@/shared/hooks/useLazyEntityList";

/** Scoped teammate MultiSelect options for task assignees and followers. */
export function useTaskPeopleOptions(input: UseTaskPeopleOptionsInput) {
  const {
    items: members,
    isLoading: membersLoading,
    handleOpenChange: onMembersOpen,
  } = useLazyEntityList(fetchTeamMembers, { preload: input.preload });
  const hasScope = input.allowedMemberIds !== null;
  const isLoading = membersLoading;

  const options = useMemo(() => {
    if (!hasScope) return [];

    const memberIdSet = new Set(input.allowedMemberIds);
    for (const key of input.value) {
      const parsed = parseTaskAssignee(key);
      if (parsed?.kind === "team") memberIdSet.add(parsed.id);
    }

    return members
      .filter((member) => memberIdSet.has(member.id))
      .map((member) => ({
        value: encodeTaskAssignee("team", member.id),
        label: member.member_name,
      }));
  }, [hasScope, input.allowedMemberIds, input.value, members]);

  const handleOpenChange = (nextOpen: boolean) => {
    onMembersOpen(nextOpen);
  };

  return { options, isLoading, hasScope, handleOpenChange };
}
