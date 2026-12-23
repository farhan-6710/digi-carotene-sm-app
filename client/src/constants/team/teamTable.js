import { TEAM_MEMBER_ROLES, TEAM_MEMBER_ROLE_LABELS } from "@/constants/team/teamMemberRoles";

// Column widths, without and with the checkbox column
export const TEAM_TABLE_GRID_CLASS = "grid-cols-[minmax(0,1.6fr)_minmax(0,1.2fr)_minmax(0,1fr)]";
export const TEAM_TABLE_BULK_GRID_CLASS = "grid-cols-[2.5rem_minmax(0,1.6fr)_minmax(0,1.2fr)_minmax(0,1fr)]";

export const TEAM_TABLE_COLUMNS = [{ label: "Name" }, { label: "Role" }, { label: "Mobile number" }];

export const ALL_ROLES = "all";
export const ROLE_FILTER_OPTIONS = [
  { value: ALL_ROLES, label: "All roles" },
  ...TEAM_MEMBER_ROLES.map((role) => ({ value: role, label: TEAM_MEMBER_ROLE_LABELS[role] })),
];
