import {
  normalizeTeamMemberRole,
  type TeamMemberRole,
} from "@/features/team-management/constants/teamMemberRoles";
import { CRM_MATRIX } from "@/shared/constants/crmRoleAccess";
import { ROLE_ACCESS } from "@/shared/constants/roleAccess";
import type {
  AccessLevel,
  CrmPermission,
  Permission,
  RbacAction,
  RbacResource,
  RoleAccess,
} from "@/shared/types/rbac";

/** Role checks for the team portal UI. Edit access in shared/constants/roleAccess.ts. */

function accessFor(role: TeamMemberRole | string | null): RoleAccess | null {
  const resolved = normalizeTeamMemberRole(role);
  return resolved ? ROLE_ACCESS[resolved] : null;
}

function levelAllows(level: AccessLevel, action: RbacAction): boolean {
  if (level === "full") return true;
  if (level === "read") return action === "read";
  return false;
}

/** Admin or manager (shared override for SM-executive-style actions). */
export function isAdminOrManagerRole(
  role: TeamMemberRole | string | null,
): boolean {
  const resolved = normalizeTeamMemberRole(role);
  return resolved === "admin" || resolved === "manager";
}

export function isAdminRole(role: TeamMemberRole | string | null): boolean {
  return normalizeTeamMemberRole(role) === "admin";
}

/** Example: can(role, "posts.update") */
export function can(
  role: TeamMemberRole | string | null,
  permission: Permission,
): boolean {
  const access = accessFor(role);
  if (!access) return false;

  const [resource, action] = permission.split(".") as [RbacResource, RbacAction];
  return levelAllows(access[resource], action);
}

/** Full project edit (not socials-only). */
export function canFullyEditProject(
  role: TeamMemberRole | string | null,
): boolean {
  return can(role, "projects.update");
}

/** Full project edit, or SM executive socials-only. */
export function canEditProjectSocials(
  role: TeamMemberRole | string | null,
): boolean {
  const access = accessFor(role);
  if (!access) return false;
  return levelAllows(access.projects, "update") || access.socialsOnly;
}

/** true = whole agency project list; false = only assigned projects. */
export function seesAllProjects(role: TeamMemberRole | string | null): boolean {
  return accessFor(role)?.seeAllProjects ?? false;
}

/** true = all production plans; false = only assigned plans. */
export function seesAllProductionPlans(
  role: TeamMemberRole | string | null,
): boolean {
  return accessFor(role)?.seeAllProductionPlans ?? false;
}

export function canCrm(
  role: TeamMemberRole | string | null,
  permission: CrmPermission,
): boolean {
  const resolved = normalizeTeamMemberRole(role);
  return resolved ? CRM_MATRIX[permission].includes(resolved) : false;
}
