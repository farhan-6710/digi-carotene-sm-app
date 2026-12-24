import { ACCOUNT_PATH } from "@/constants/routes/accountRoutes";
import { FOLLOW_UPS_PATH, LEADS_PATH, MEETINGS_PATH } from "@/constants/routes/crmRoutes";
import { NOTIFICATIONS_PATH } from "@/constants/routes/notificationsRoutes";
import { SALES_REPORT_PATH } from "@/constants/routes/analyticsReportsRoutes";
import { AUDIT_LOG_PATH, CRM_SETTINGS_PATH, GENERAL_SETTINGS_PATH } from "@/constants/routes/settingsRoutes";
import { TASKS_PATH } from "@/constants/routes/tasksRoutes";

// CRM-only roles: they see the CRM and the few pages a rep needs, nothing else.
export const SALES_ROLES = ["sales_manager", "sales_executive"];

// The pages open to sales roles, with everything below them. Every other page sends them to Follow-ups.
// The audit log is here because that page itself sends who may not see it to the general settings
export const SALES_ROLE_ALLOWED_PATHS = [
  FOLLOW_UPS_PATH,
  LEADS_PATH,
  MEETINGS_PATH,
  SALES_REPORT_PATH,
  TASKS_PATH,
  NOTIFICATIONS_PATH,
  ACCOUNT_PATH,
  GENERAL_SETTINGS_PATH,
  CRM_SETTINGS_PATH,
  AUDIT_LOG_PATH,
];
