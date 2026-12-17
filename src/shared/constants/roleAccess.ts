import type { TeamMemberRole } from "@/features/team-management/constants/teamMemberRoles";
import type { RoleAccess } from "@/shared/types/rbac";

/**
 * Team portal RBAC for the UI (from `team_members.team_role`).
 * The database enforces the same rules (migrations 108, 118, 131, 132): change both together.
 *
 * HOW TO CHANGE ACCESS
 * 1. Find the role in ROLE_ACCESS below.
 * 2. Set each area to "none" | "read" | "full".
 * 3. Flip seeAll* / socialsOnly if needed.
 *
 * "none" = no access
 * "read" = view only
 * "full" = create + read + update + delete
 *
 * UI should call `can(role, "posts.update")` (via usePermissions) — not `role === "admin"`.
 */

/** ─── Edit role access here (single source of truth) ─── */
export const ROLE_ACCESS: Record<TeamMemberRole, RoleAccess> = {
  admin: {
    team: "full",
    clients: "full",
    projects: "full",
    posts: "full",
    productionPlans: "full",
    tasks: "full",
    leads: "full",
    crm: "full",
    seeAllProjects: true,
    seeAllProductionPlans: true,
    socialsOnly: false,
  },
  manager: {
    team: "none",
    clients: "full",
    projects: "full",
    posts: "full",
    productionPlans: "read",
    tasks: "full",
    leads: "none",
    crm: "none",
    seeAllProjects: false,
    seeAllProductionPlans: false,
    socialsOnly: false,
  },
  sm_executive: {
    team: "none",
    clients: "none",
    // View assigned projects only (manager or active team seat) — not agency-wide.
    projects: "read",
    posts: "full",
    productionPlans: "none",
    tasks: "full",
    leads: "none",
    crm: "none",
    seeAllProjects: false,
    seeAllProductionPlans: false,
    socialsOnly: true,
  },
  editor: {
    team: "none",
    clients: "none",
    projects: "read",
    posts: "read",
    productionPlans: "none",
    tasks: "none",
    leads: "none",
    crm: "none",
    seeAllProjects: false,
    seeAllProductionPlans: false,
    socialsOnly: false,
  },
  // Sales roles: CRM only. Row-level limits (own leads for executives) live in RLS.
  sales_manager: {
    team: "none",
    clients: "none",
    projects: "none",
    posts: "none",
    productionPlans: "none",
    tasks: "full",
    leads: "full",
    crm: "full",
    seeAllProjects: false,
    seeAllProductionPlans: false,
    socialsOnly: false,
  },
  sales_executive: {
    team: "none",
    clients: "none",
    projects: "none",
    posts: "none",
    productionPlans: "none",
    tasks: "full",
    leads: "full",
    crm: "full",
    seeAllProjects: false,
    seeAllProductionPlans: false,
    socialsOnly: false,
  },
};
