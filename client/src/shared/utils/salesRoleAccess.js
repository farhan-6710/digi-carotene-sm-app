import { normalizeTeamMemberRole } from "@/features/team-management/constants/teamMemberRoles";
import { SALES_ROLE_ALLOWED_PATHS, SALES_ROLES } from "@/shared/constants/salesRoleAccess";

export function isSalesRole(role) {
  const resolved = normalizeTeamMemberRole(role);
  return resolved !== null && SALES_ROLES.includes(resolved);
}

/** `/team-portal/crm/leads/1` → allowed; `/team-portal/crmx` → not (segment boundary). */
export function isPathAllowedForSalesRole(pathname) {
  return SALES_ROLE_ALLOWED_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}
