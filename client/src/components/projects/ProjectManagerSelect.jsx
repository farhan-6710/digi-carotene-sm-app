import { UserRound } from "lucide-react";
import { useMemo } from "react";

import { isProjectManagerRole } from "@/constants/team/teamMemberRoles";
import { useAuth } from "@/hooks/auth/useAuth";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePickerOptions } from "@/hooks/shared/usePickerOptions";
import { mergeOptionsByValue } from "@/utils/shared/mergeOptionsByValue";
import { ComboBox } from "@/components/shared/ComboBox";

// Picks the manager of a project: a manager or an admin. seedManager: the saved manager
export function ProjectManagerSelect({
  value,
  onChange,
  disabled = false,
  seedManager = null,
}) {
  const { teamRole, teamMemberId } = useAuth();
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

    // The database lets a manager create only projects they manage; a hand-over is an edit (seeded).
    const onlySelf = teamRole === "manager" && !seedManager;
    const managers = members.filter((member) => isProjectManagerRole(member.team_role));
    const selectable = onlySelf ? managers.filter((member) => member.id === teamMemberId) : managers;
    const fetchedOptions = selectable.map((member) => ({
      value: member.id,
      label: member.member_name,
      icon: <UserRound className="size-3.5 opacity-70" />,
    }));

    return mergeOptionsByValue(seedOptions, fetchedOptions);
  }, [members, seedManager, teamMemberId, teamRole, value]);

  return (
    <ComboBox
      value={value}
      onChange={onChange}
      options={options}
      isLoading={isLoading}
      disabled={disabled}
      placeholder="Select manager"
      listTitle="Select manager or admin"
      emptyMessage="No managers or admins found. Add a team member with manager or admin role first."
      noMatchMessage="No matching managers or admins found."
      mode="value"
      onOpenChange={onOpenChange}
    />
  );
}
