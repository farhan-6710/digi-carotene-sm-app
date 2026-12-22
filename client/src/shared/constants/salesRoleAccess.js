import { CRM_BASE_PATH } from "@/features/crm/constants/routes";

/** CRM-only roles: they see the CRM and the few pages a rep needs, nothing else. */
export const SALES_ROLES = ["sales_manager", "sales_executive"];

/** Team-portal paths (and their sub-paths) open to sales roles. Everything else redirects to CRM Today. */
export const SALES_ROLE_ALLOWED_PATHS = [
  CRM_BASE_PATH,
  "/team-portal/tasks",
  "/team-portal/notifications",
  "/team-portal/account",
  "/team-portal/settings",
];
