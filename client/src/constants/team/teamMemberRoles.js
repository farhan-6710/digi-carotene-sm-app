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

// What the role may do, below the role in the team member form. The rules are in constants/shared/roleAccess.js
export const TEAM_MEMBER_ROLE_HINTS = {
  sm_executive: "Works on the posts, social links and plans they are assigned to.",
  editor: "Works on the content of the plans they are assigned to.",
  manager: "Manages clients, and their own projects and posts. Approves plan content.",
  admin: "Sees and changes everything, also the team.",
  sales_manager: "Sees and changes all leads. No projects or posts.",
  sales_executive: "Sees and changes their own leads. No projects or posts.",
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
