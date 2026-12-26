import { UserRound } from "lucide-react";
import { useMemo } from "react";

import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePickerOptions } from "@/hooks/shared/usePickerOptions";
import { mergeOptionsByValue } from "@/utils/shared/mergeOptionsByValue";
import { can } from "@/utils/shared/permissions";
import { ComboBox } from "@/components/shared/ComboBox";

// Picks the manager of a project: someone whose role may edit projects. seedManager: the saved manager
export function ProjectManagerSelect({
  value,
  onChange,
  disabled = false,
  seedManager = null,
}) {
  const { items: members, isLoading, onOpenChange } = usePickerOptions(QUERY_KEYS.TEAM_MEMBERS, fetchTeamMembers);

  const options = useMemo(() => {
    const seedOptions =
      seedManager && seedManager.id === value
        ? [
            {
              value: seedManager.id,
              label: seedManager.member_name,
              icon: <UserRound className="size-3.5 opacity-70" />,
            },
          ]
        : [];

    const managers = members.filter((member) => can(member.role, "projects.update"));
    const fetchedOptions = managers.map((member) => ({
      value: member.id,
      label: member.member_name,
      icon: <UserRound className="size-3.5 opacity-70" />,
    }));

    return mergeOptionsByValue(seedOptions, fetchedOptions);
  }, [members, seedManager, value]);

  return (
    <ComboBox
      value={value}
      onChange={onChange}
      options={options}
      isLoading={isLoading}
      disabled={disabled}
      placeholder="Select manager"
      listTitle="Select manager"
      emptyMessage="No one may edit projects yet. Allow it in a role first, in Settings."
      noMatchMessage="No matching people found."
      mode="value"
      onOpenChange={onOpenChange}
    />
  );
}
