import { ACCOUNT_PATH } from "@/constants/routes/accountRoutes";
import { CLIENT_HOME, DASHBOARD_PATH } from "@/constants/routes/authRoutes";
import {
  CLIENT_PLANS_PATH,
  CLIENT_PROJECTS_PATH,
  CLIENT_RESULTS_ADS_PATH,
  CLIENT_RESULTS_PATH,
  CLIENT_RESULTS_POSTS_PATH,
  CLIENT_SHOOTS_PATH,
} from "@/constants/routes/clientPortalRoutes";
import { CLIENT_TASKS_PATH } from "@/constants/routes/clientPortalTaskRoutes";
import { CLIENTS_PATH } from "@/constants/routes/clientsRoutes";
import {
  FOLLOW_UPS_PATH,
  LEADS_BOARD_PATH,
  LEADS_PATH,
  MEETINGS_PATH,
  WON_LEADS_PATH,
} from "@/constants/routes/crmRoutes";
import { DEVELOPMENT_PROJECTS_PATH } from "@/constants/routes/devProjectsRoutes";
import { NOTIFICATIONS_PATH } from "@/constants/routes/notificationsRoutes";
import { OTHER_PROJECTS_PATH } from "@/constants/routes/otherProjectsRoutes";
import { ADD_POSTS_PATH, POSTS_PATH } from "@/constants/routes/postsRoutes";
import { PLANS_PATH } from "@/constants/routes/productionPlansRoutes";
import { PROMISED_POSTS_PATH, PROJECTS_PATH } from "@/constants/routes/projectsRoutes";
import {
  CLIENT_REPORT_PDF_PATH,
  CLIENTS_REPORT_PATH,
  POSTS_REPORT_PATH,
  ANALYTICS_REPORTS_PATH,
  SALES_REPORT_PATH,
  TEAM_REPORT_PATH,
} from "@/constants/routes/analyticsReportsRoutes";
import {
  AUDIT_LOG_PATH,
  CONNECTED_ACCOUNTS_PATH,
  CRM_SETTINGS_PATH,
  GENERAL_SETTINGS_PATH,
  SETTINGS_PATH,
} from "@/constants/routes/settingsRoutes";
import { SHOOTS_PATH } from "@/constants/routes/shootsRoutes";
import { ADS_PATH, SOCIAL_MEDIA_PATH, SOCIAL_MEDIA_POSTS_PATH } from "@/constants/routes/socialMediaRoutes";
import { TASKS_PATH } from "@/constants/routes/tasksRoutes";
import { TEAM_PATH } from "@/constants/routes/teamMembersRoutes";

// The addresses until December 2026 and where they are now. Links in emails, chat and notes still hold them.
// The first match counts, so a longer address comes before the shorter one it starts with
export const OLD_ADDRESSES = [
  ["/team-portal/home", DASHBOARD_PATH],
  ["/team-portal/today", DASHBOARD_PATH],
  ["/team-portal/growth-and-analytics/content-performance/posts", SOCIAL_MEDIA_POSTS_PATH],
  ["/team-portal/growth-and-analytics/content-performance", SOCIAL_MEDIA_POSTS_PATH],
  ["/team-portal/growth-and-analytics/campaigns", ADS_PATH],
  ["/team-portal/growth-and-analytics/custom-report", CLIENT_REPORT_PDF_PATH],
  ["/team-portal/growth-and-analytics/manage-accounts", CONNECTED_ACCOUNTS_PATH],
  ["/team-portal/growth-and-analytics", SOCIAL_MEDIA_PATH],
  ["/team-portal/posts-management/add-post", ADD_POSTS_PATH],
  ["/team-portal/posts-management", POSTS_PATH],
  ["/team-portal/post-approvals", NOTIFICATIONS_PATH],
  ["/team-portal/tasks-management", TASKS_PATH],
  ["/team-portal/crm/today", FOLLOW_UPS_PATH],
  ["/team-portal/crm/my-day", FOLLOW_UPS_PATH],
  ["/team-portal/crm/leads", LEADS_PATH],
  ["/team-portal/crm/board", LEADS_BOARD_PATH],
  ["/team-portal/crm/meetings", MEETINGS_PATH],
  ["/team-portal/crm/overview", SALES_REPORT_PATH],
  ["/team-portal/crm/settings", CRM_SETTINGS_PATH],
  ["/team-portal/crm/won", WON_LEADS_PATH],
  ["/team-portal/crm/contact", WON_LEADS_PATH],
  ["/team-portal/crm", FOLLOW_UPS_PATH],
  ["/team-portal/production-planner", PLANS_PATH],
  ["/team-portal/shoot-bookings", SHOOTS_PATH],
  ["/team-portal/projects-management", PROJECTS_PATH],
  ["/team-portal/project-commitments", PROMISED_POSTS_PATH],
  ["/team-portal/dev-projects-management", DEVELOPMENT_PROJECTS_PATH],
  ["/team-portal/other-projects-management", OTHER_PROJECTS_PATH],
  ["/team-portal/clients-management", CLIENTS_PATH],
  ["/team-portal/team-management", TEAM_PATH],
  ["/team-portal/profile", ACCOUNT_PATH],
  ["/team-portal/reports/posts", POSTS_REPORT_PATH],
  ["/team-portal/reports/clients", CLIENTS_REPORT_PATH],
  ["/team-portal/reports/team", TEAM_REPORT_PATH],
  ["/team-portal/reports/sales", SALES_REPORT_PATH],
  ["/team-portal/reports/client-report", CLIENT_REPORT_PDF_PATH],
  ["/client-portal/dashboard", CLIENT_HOME],
  ["/client-portal/dev-projects", `${CLIENT_PROJECTS_PATH}/development`],
  ["/client-portal/other-projects", `${CLIENT_PROJECTS_PATH}/other`],
  ["/client-portal/tasks-management", CLIENT_TASKS_PATH],
  ["/client-portal/production-planner", CLIENT_PLANS_PATH],
  ["/client-portal/shoot-bookings", CLIENT_SHOOTS_PATH],
  ["/client-portal/growth-and-analytics/content-performance/posts", CLIENT_RESULTS_POSTS_PATH],
  ["/client-portal/growth-and-analytics/content-performance", CLIENT_RESULTS_POSTS_PATH],
  ["/client-portal/growth-and-analytics/campaigns", CLIENT_RESULTS_ADS_PATH],
  ["/client-portal/growth-and-analytics", CLIENT_RESULTS_PATH],
];

// Pages that were one address with a ?tab=. Now each tab has its own address
export const OLD_ADDRESSES_WITH_TABS = {
  "/team-portal/analytics": {
    newPath: POSTS_REPORT_PATH,
    tabs: { clients: CLIENTS_REPORT_PATH, employees: TEAM_REPORT_PATH, sales: SALES_REPORT_PATH },
  },
  "/team-portal/reports": { newPath: CLIENTS_REPORT_PATH, tabs: {} },
  [ANALYTICS_REPORTS_PATH]: { newPath: POSTS_REPORT_PATH, tabs: {} },
  [SETTINGS_PATH]: { newPath: GENERAL_SETTINGS_PATH, tabs: { audit: AUDIT_LOG_PATH, crm: CRM_SETTINGS_PATH } },
};
