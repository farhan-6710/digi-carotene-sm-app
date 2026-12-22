import { useMemo } from "react";

import {
  TEAM_MEMBER_ROLES,
  TEAM_MEMBER_ROLE_LABELS,
} from "@/features/team-management/constants/teamMemberRoles";
import { ComboBox } from "@/shared/components/ComboBox";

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
