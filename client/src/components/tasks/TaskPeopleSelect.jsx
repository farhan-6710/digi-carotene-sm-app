import { useMemo } from "react";

import { MultiSelect } from "@/components/shared/MultiSelect";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePickerOptions } from "@/hooks/shared/usePickerOptions";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { encodeTaskAssignee, parseTaskAssignee } from "@/utils/tasks/taskAssigneeUtils";

// Picks the assignees or followers of a task: the teammates on its project, and those already picked.
// allowedMemberIds: null while no project is chosen
export function TaskPeopleSelect({ label, value, onChange, allowedMemberIds, excludeKeys = [], disabled = false }) {
  const { items: members, isLoading, isLoadingError, onOpenChange } = usePickerOptions(
    QUERY_KEYS.TEAM_MEMBERS,
    fetchTeamMembers,
  );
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
  else if (isLoadingError) emptyMessage = "The team could not be loaded.";

  return (
    <MultiSelect
      value={value}
      onChange={onChange}
      options={options}
      isLoading={isLoading}
      disabled={disabled || !hasProject}
      label={label}
      placeholder={hasProject ? "Add project teammates" : "Select a project first"}
      emptyMessage={emptyMessage}
      excludeValues={excludeKeys}
      onOpenChange={onOpenChange}
    />
  );
}
