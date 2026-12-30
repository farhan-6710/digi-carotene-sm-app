import { useMemo } from "react";

import { MultiSelect } from "@/components/shared/MultiSelect";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePickerOptions } from "@/hooks/shared/usePickerOptions";
import { fetchTeamMembers } from "@/services/team/teamMembersService";

// Picks the assignees or followers of a task: the teammates on its project, and those already picked.
// value: their ids. allowedMemberIds: null while no project is chosen
export function TaskPeopleSelect({ label, value, onChange, allowedMemberIds, excludeIds = [], disabled = false }) {
  const { items: members, isLoading, isLoadingError, onOpenChange } = usePickerOptions(
    QUERY_KEYS.TEAM_MEMBERS,
    fetchTeamMembers,
  );
  const hasProject = allowedMemberIds !== null;

  const options = useMemo(() => {
    if (!hasProject) return [];
    return members
      .filter((member) => allowedMemberIds.includes(member.id) || value.includes(member.id))
      .map((member) => ({ value: member.id, label: member.member_name }));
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
      excludeValues={excludeIds}
      onOpenChange={onOpenChange}
    />
  );
}
