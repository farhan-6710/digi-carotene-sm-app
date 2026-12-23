import { useMemo } from "react";

import {
  TEAM_MEMBER_ROLES,
  TEAM_MEMBER_ROLE_LABELS,
} from "@/constants/team/teamMemberRoles";
import { ComboBox } from "@/components/shared/ComboBox";

// Picks the role of a team member in the form
export function TeamMemberRoleSelect({
  value,
  onChange,
  disabled = false,
}) {
  const options = useMemo(
    () =>
      TEAM_MEMBER_ROLES.map((role) => ({
        value: role,
        label: TEAM_MEMBER_ROLE_LABELS[role],
      })),
    [],
  );

  return (
    <ComboBox
      value={value}
      onChange={(next) => {
        if (next) {
          onChange(next);
        }
      }}
      options={options}
      disabled={disabled}
      placeholder="Select role"
      listTitle="Select team member role"
      mode="value"
    />
  );
}
