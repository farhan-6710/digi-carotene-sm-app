import { normalizeTeamMemberRole } from "@/constants/team/teamMemberRoles";
import { SALES_ROLE_ALLOWED_PATHS, SALES_ROLES } from "@/constants/shared/salesRoleAccess";

export function isSalesRole(role) {
  const resolved = normalizeTeamMemberRole(role);
  return resolved !== null && SALES_ROLES.includes(resolved);
}

// `/team-portal/leads/1` is allowed, `/team-portal/leadsx` is not
export function isPathAllowedForSalesRole(pathname) {
  return SALES_ROLE_ALLOWED_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}
