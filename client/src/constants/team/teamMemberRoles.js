export const TEAM_MEMBER_ROLES = [
  "sm_executive",
  "editor",
  "manager",
  "admin",
  "sales_manager",
  "sales_executive",
];

export const TEAM_MEMBER_ROLE_LABELS = {
  sm_executive: "SM Executive",
  editor: "Editor/Designer",
  manager: "Manager",
  admin: "Admin",
  sales_manager: "Sales Manager",
  sales_executive: "Sales Executive",
};

const TEAM_MEMBER_ROLE_BADGE_CLASS = {
  sm_executive: "bg-status-scheduled/10 text-status-scheduled",
  editor: "bg-status-done/10 text-status-done",
  manager: "bg-status-sent-for-approval/10 text-status-sent-for-approval",
  admin: "bg-status-approved/10 text-status-approved",
  sales_manager: "bg-status-changes-suggested/10 text-status-changes-suggested",
  sales_executive: "bg-muted text-foreground",
};

export const DEFAULT_TEAM_MEMBER_ROLE = "sm_executive";

// Roles eligible to be assigned as a project manager.
export function isProjectManagerRole(role) {
  return role === "manager" || role === "admin";
}

const TEAM_MEMBER_ROLE_SET = new Set(TEAM_MEMBER_ROLES);

// Rows from before migration 071 still say `executive`
export function normalizeTeamMemberRole(role) {
  if (!role) return null;
  if (role === "executive") return "sm_executive";
  if (TEAM_MEMBER_ROLE_SET.has(role)) return role;
  return null;
}

export function teamMemberRoleLabel(role) {
  const normalized = normalizeTeamMemberRole(role);
  if (!normalized) return "Unknown role";
  return TEAM_MEMBER_ROLE_LABELS[normalized];
}

export function teamMemberRoleBadgeClass(role) {
  const normalized = normalizeTeamMemberRole(role);
  if (!normalized) return "bg-muted text-muted-foreground";
  return TEAM_MEMBER_ROLE_BADGE_CLASS[normalized];
}
