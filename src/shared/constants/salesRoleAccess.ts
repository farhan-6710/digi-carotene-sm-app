import { CRM_BASE_PATH } from "@/features/crm/constants/routes";
import type { TeamMemberRole } from "@/features/team-management/constants/teamMemberRoles";

/** CRM-only roles: they see the CRM and the few pages a rep needs, nothing else. */
export const SALES_ROLES: TeamMemberRole[] = ["sales_manager", "sales_executive"];

/** Team-portal paths (and their sub-paths) open to sales roles. Everything else redirects to My Day. */
export const SALES_ROLE_ALLOWED_PATHS = [
  CRM_BASE_PATH,
  "/team-portal/tasks-management",
  "/team-portal/notifications",
  "/team-portal/analytics",
  "/team-portal/account",
  "/team-portal/settings",
];
