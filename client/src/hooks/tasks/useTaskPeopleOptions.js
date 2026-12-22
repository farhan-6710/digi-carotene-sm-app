import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { encodeTaskAssignee, parseTaskAssignee } from "@/utils/tasks/taskAssigneeUtils";

const NO_MEMBERS = [];

// The teammates to pick from as assignees or followers: those on the project, and those already picked.
// allowedMemberIds: null while no project is chosen
export function useTaskPeopleOptions({ allowedMemberIds, value }) {
  const membersQuery = useQuery({ queryKey: QUERY_KEYS.TEAM_MEMBERS, queryFn: fetchTeamMembers });
  const members = membersQuery.data ?? NO_MEMBERS;
  const hasProject = allowedMemberIds !== null;

  const options = useMemo(() => {
    if (!hasProject) return [];
    const pickedIds = value.map(parseTaskAssignee).flatMap((picked) => (picked?.kind === "team" ? [picked.id] : []));
    const ids = new Set([...allowedMemberIds, ...pickedIds]);
    return members
      .filter((member) => ids.has(member.id))
      .map((member) => ({ value: encodeTaskAssignee("team", member.id), label: member.member_name }));
  }, [hasProject, allowedMemberIds, value, members]);

  let emptyMessage = "No project teammates available.";
  if (!hasProject) emptyMessage = "Select a project first.";
  else if (membersQuery.isLoadingError) emptyMessage = "The team could not be loaded.";

  return { options, isLoading: membersQuery.isPending, hasProject, emptyMessage };
}
