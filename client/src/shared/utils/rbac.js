import { normalizeTeamMemberRole } from "@/features/team-management/constants/teamMemberRoles";
import { CRM_MATRIX } from "@/shared/constants/crmRoleAccess";
import { ROLE_ACCESS } from "@/shared/constants/roleAccess";

/** Role checks for the team portal UI. Edit access in shared/constants/roleAccess.js. */

function accessFor(role) {
  const resolved = normalizeTeamMemberRole(role);
  return resolved ? ROLE_ACCESS[resolved] : null;
}

function levelAllows(level, action) {
  if (level === "full") return true;
  if (level === "read") return action === "read";
  return false;
}

/** Admin or manager (shared override for SM-executive-style actions). */
export function isAdminOrManagerRole(role) {
  const resolved = normalizeTeamMemberRole(role);
  return resolved === "admin" || resolved === "manager";
}

export function isAdminRole(role) {
  return normalizeTeamMemberRole(role) === "admin";
}

/** Example: can(role, "posts.update") */
export function can(role, permission) {
  const access = accessFor(role);
  if (!access) return false;

  const [resource, action] = permission.split(".");
  return levelAllows(access[resource], action);
}

/** Full project edit (not socials-only). */
export function canFullyEditProject(role) {
  return can(role, "projects.update");
}

/** Full project edit, or SM executive socials-only. */
export function canEditProjectSocials(role) {
  const access = accessFor(role);
  if (!access) return false;
  return levelAllows(access.projects, "update") || access.socialsOnly;
}

/** true = whole agency project list; false = only assigned projects. */
export function seesAllProjects(role) {
  return accessFor(role)?.seeAllProjects ?? false;
}

/** true = all production plans; false = only assigned plans. */
export function seesAllProductionPlans(role) {
  return accessFor(role)?.seeAllProductionPlans ?? false;
}

export function canCrm(role, permission) {
  const resolved = normalizeTeamMemberRole(role);
  return resolved ? CRM_MATRIX[permission].includes(resolved) : false;
}
