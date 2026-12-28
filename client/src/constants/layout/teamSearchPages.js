import { Bell, CalendarDays, ChartColumn, Columns3, FileChartColumn, FolderKanban, ListTodo, Settings, UserRound } from "lucide-react";

import { ACCOUNT_PATH } from "@/constants/routes/accountRoutes";
import { LEADS_BOARD_PATH } from "@/constants/routes/crmRoutes";
import { DEVELOPMENT_PROJECTS_PATH } from "@/constants/routes/devProjectsRoutes";
import { NOTIFICATIONS_PATH } from "@/constants/routes/notificationsRoutes";
import { OTHER_PROJECTS_PATH } from "@/constants/routes/otherProjectsRoutes";
import { ADD_POSTS_PATH } from "@/constants/routes/postsRoutes";
import { PROMISED_POSTS_PATH } from "@/constants/routes/projectsRoutes";
import {
  CLIENT_REPORT_PDF_PATH,
  CLIENTS_REPORT_PATH,
  SALES_REPORT_PATH,
  TEAM_REPORT_PATH,
} from "@/constants/routes/analyticsReportsRoutes";
import {
  AUDIT_LOG_PATH,
  CONNECTED_ACCOUNTS_PATH,
  CRM_SETTINGS_PATH,
  ORGANISATION_SETTINGS_PATH,
  ROLES_SETTINGS_PATH,
} from "@/constants/routes/settingsRoutes";
import { SOCIAL_MEDIA_POSTS_PATH } from "@/constants/routes/socialMediaRoutes";
import { ALL_TASKS_PATH, TODOS_PATH } from "@/constants/routes/tasksRoutes";

// Pages that the search finds and the sidebar does not show, because they are a tab of a page or are in the header.
// needs: the permission to open them. onlyAdmin: only for admins. words: what they are found by too, such as their old name
export const TEAM_SEARCH_PAGES = [
  { label: "All tasks", to: ALL_TASKS_PATH, Icon: ListTodo, needs: "tasks.read" },
  { label: "My to-dos", to: TODOS_PATH, Icon: ListTodo, words: "todos" },
  { label: "Add posts", to: ADD_POSTS_PATH, Icon: CalendarDays, needs: "posts.create" },
  { label: "Development projects", to: DEVELOPMENT_PROJECTS_PATH, Icon: FolderKanban, needs: "projects.read" },
  { label: "Other projects", to: OTHER_PROJECTS_PATH, Icon: FolderKanban, needs: "projects.read" },
  { label: "Promised posts", to: PROMISED_POSTS_PATH, Icon: FolderKanban, needs: "projects.read", words: "project commitments" },
  { label: "Leads board", to: LEADS_BOARD_PATH, Icon: Columns3, needs: "leads.read", words: "crm pipeline" },
  { label: "Social media posts", to: SOCIAL_MEDIA_POSTS_PATH, Icon: ChartColumn, needs: "results.read", words: "content performance" },
  { label: "Clients report", to: CLIENTS_REPORT_PATH, Icon: FileChartColumn, needs: "reports.read", words: "analytics" },
  { label: "Team report", to: TEAM_REPORT_PATH, Icon: FileChartColumn, needs: "reports.read", words: "analytics employees" },
  { label: "Sales report", to: SALES_REPORT_PATH, Icon: FileChartColumn, needs: "leads.read", words: "crm overview" },
  { label: "Client report (PDF)", to: CLIENT_REPORT_PDF_PATH, Icon: FileChartColumn, needs: "reports.read", words: "custom report builder" },
  { label: "Organisation", to: ORGANISATION_SETTINGS_PATH, Icon: Settings, onlyAdmin: true, words: "agency company contact details" },
  { label: "Roles", to: ROLES_SETTINGS_PATH, Icon: Settings, onlyAdmin: true, words: "permissions access rights" },
  { label: "CRM settings", to: CRM_SETTINGS_PATH, Icon: Settings, needs: "crmSettings.read" },
  { label: "Connected accounts", to: CONNECTED_ACCOUNTS_PATH, Icon: Settings, needs: "results.read", words: "manage accounts instagram facebook meta google" },
  { label: "Audit log", to: AUDIT_LOG_PATH, Icon: Settings, needs: "auditLog.read" },
  { label: "Notifications", to: NOTIFICATIONS_PATH, Icon: Bell, words: "approvals" },
  { label: "Account", to: ACCOUNT_PATH, Icon: UserRound, words: "profile password" },
];
