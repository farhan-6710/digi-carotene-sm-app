import { useMemo } from "react";

import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePickerOptions } from "@/hooks/shared/usePickerOptions";
import { mergeOptionsByValue } from "@/utils/shared/mergeOptionsByValue";
import { MultiSelect } from "@/components/shared/MultiSelect";

// Picks the team members of a project. seedMembers: the saved ones, also those missing from the list
export function ProjectTeamMembersSelect({
  value = [],
  onChange,
  excludeMemberIds = [],
  disabled = false,
  seedMembers = [],
}) {
  const { items: members, isLoading, onOpenChange } = usePickerOptions(QUERY_KEYS.TEAM_MEMBERS, fetchTeamMembers);

  const options = useMemo(() => {
    const seedOptions = seedMembers
      .filter((member) => value.includes(member.id))
      .map((member) => ({
        value: member.id,
        label: member.member_name,
      }));

    const fetchedOptions = members.map((member) => ({
      value: member.id,
      label: member.member_name,
    }));

    return mergeOptionsByValue(seedOptions, fetchedOptions);
  }, [members, seedMembers, value]);

  return (
    <MultiSelect
      value={value}
      onChange={onChange}
      options={options}
      isLoading={isLoading}
      disabled={disabled}
      label="Team members"
      placeholder="Select team members"
      emptyMessage="No team members available."
      excludeValues={excludeMemberIds}
      onOpenChange={onOpenChange}
    />
  );
}
