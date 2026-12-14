import { LegacyTasksRedirect } from "@/app/routes/LegacyTasksRedirect";
import { Navigate, type RouteObject } from "react-router";

import * as P from "@/app/routes/teamPages";
import { teamGrowthChildRoutes } from "@/app/routes/growthRoutes";
import { TeamIndexRedirect } from "@/features/auth/components/TeamIndexRedirect";
import { TeamRoute } from "@/features/auth/components/TeamRoute";
import { CrmAccessGate } from "@/features/crm/components/CrmAccessGate";
import { CrmLayout } from "@/features/crm/components/CrmLayout";
import { CRM_TRANSITION_HANDLE } from "@/features/crm/constants/navigation";
import { TODAY_PATH, WON_LEADS_PATH } from "@/features/crm/constants/routes";
import { TEAM_PORTAL_BASE_PATH } from "@/shared/constants/routes";
import { RouteErrorPage } from "@/shared/pages/RouteErrorPage";

/** CRM tabs share one header (CrmLayout); the lead page sits outside it with its own back link. */
const crmTabRoutes: RouteObject[] = [
  { path: "today", element: <P.TodayPage /> },
  { path: "leads", element: <P.LeadsManagementPage /> },
  { path: "board", element: <P.LeadsBoardPage /> },
  { path: "meetings", element: <P.MeetingsPage /> },
  { path: "overview", element: <P.OverviewPage /> },
  { path: "settings", element: <P.CrmSettingsPage /> },
];

const crmRoutes: RouteObject[] = [
  { index: true, element: <Navigate to="today" replace /> },
  { element: <CrmLayout />, handle: CRM_TRANSITION_HANDLE, children: crmTabRoutes },
  { path: "leads/:leadId", element: <P.LeadDetailPage /> },
  { path: "won", element: <Navigate to={WON_LEADS_PATH} replace /> },
  { path: "my-day", element: <Navigate to={TODAY_PATH} replace /> },
  { path: "contact", element: <Navigate to={WON_LEADS_PATH} replace /> },
];

const teamPageRoutes: RouteObject[] = [
  { index: true, element: <TeamIndexRedirect /> },
  { path: "dashboard", element: <P.TeamDashboardPage /> },
  { path: "growth-and-analytics", element: <P.GrowthAnalyticsOutlet />, children: teamGrowthChildRoutes },
  { path: "posts-management", element: <P.PostsManagementPage /> },
  { path: "posts-management/day/:date", element: <P.PostsDayPage /> },
  { path: "posts-management/add-post", element: <P.AddPostsPage /> },
  { path: "posts-management/:postId", element: <P.PostDetailPage /> },
  { path: "notifications", element: <P.NotificationsPage /> },
  { path: "post-approvals", element: <Navigate to={`${TEAM_PORTAL_BASE_PATH}/notifications`} replace /> },
  { path: "tasks", element: <P.MyTasksPage /> },
  { path: "tasks/all", element: <P.TasksManagementPage /> },
  { path: "tasks/:taskId/subtasks/:subtaskId", element: <P.SubtaskDetailPage /> },
  { path: "tasks/:taskId", element: <P.TaskDetailPage /> },
  { path: "tasks-management/*", element: <LegacyTasksRedirect /> },
  { path: "crm", element: <CrmAccessGate />, children: crmRoutes },
  { path: "production-planner", element: <P.ProductionPlannerPage /> },
  { path: "production-planner/:planId", element: <P.ProductionPlanDetailPage /> },
  { path: "shoot-bookings", element: <P.ShootBookingsPage /> },
  { path: "projects-management", element: <P.ProjectsManagementPage /> },
  { path: "projects-management/:projectId", element: <P.ProjectDetailPage /> },
  { path: "project-commitments", element: <P.ProjectCommitmentsPage /> },
  { path: "other-projects-management", element: <P.OtherProjectsManagementPage /> },
  { path: "other-projects-management/:projectId", element: <P.OtherProjectDetailPage /> },
  { path: "dev-projects-management", element: <P.DevProjectsManagementPage /> },
  { path: "dev-projects-management/:projectId", element: <P.DevProjectDetailPage /> },
  { path: "clients-management", element: <P.ClientsManagementPage /> },
  { path: "clients-management/:clientId", element: <P.ClientDetailPage /> },
  { path: "team-management", element: <P.TeamManagementPage /> },
  { path: "team-management/:memberId", element: <P.TeamMemberDetailPage /> },
  { path: "analytics", element: <P.AnalyticsPage /> },
  { path: "reports", element: <P.ReportsPage /> },
  { path: "account", element: <P.AccountPage /> },
  { path: "profile", element: <Navigate to={`${TEAM_PORTAL_BASE_PATH}/account`} replace /> },
  { path: "settings", element: <P.SettingsPage /> },
];

/** Team portal (`/team-portal/*`). */
export const teamRoutes: RouteObject = {
  path: TEAM_PORTAL_BASE_PATH,
  element: <TeamRoute />,
  errorElement: <RouteErrorPage />,
  children: [{ element: <P.TeamLayout />, children: teamPageRoutes }],
};
