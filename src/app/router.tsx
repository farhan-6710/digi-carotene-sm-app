import { createBrowserRouter, Navigate } from "react-router";

import { lazyRoutePage } from "@/app/lazyRoute";
import { TeamRoute } from "@/features/auth/components/TeamRoute";
import { ClientRoute } from "@/features/auth/components/ClientRoute";
import { UserRoute } from "@/features/auth/components/UserRoute";
import { TeamIndexRedirect } from "@/features/auth/components/TeamIndexRedirect";
import { CrmAccessGate } from "@/features/crm/components/CrmAccessGate";
import { NotFoundPage } from "@/shared/pages/NotFoundPage";
import { RouteErrorPage } from "@/shared/pages/RouteErrorPage";

const PublicLayout = lazyRoutePage(
  () => import("@/shared/layouts/PublicLayout"),
  "PublicLayout",
);
const TeamLayout = lazyRoutePage(
  () => import("@/shared/layouts/TeamLayout"),
  "TeamLayout",
);
const ClientLayout = lazyRoutePage(
  () => import("@/shared/layouts/ClientLayout"),
  "ClientLayout",
);

const HomePage = lazyRoutePage(
  () => import("@/features/public/pages/HomePage"),
  "HomePage",
);
const AboutPage = lazyRoutePage(
  () => import("@/features/public/pages/AboutPage"),
  "AboutPage",
);
const GrowthAnalyticsOutlet = lazyRoutePage(
  () => import("@/features/growth-and-analytics/pages/GrowthAnalyticsOutlet"),
  "GrowthAnalyticsOutlet",
);
const GrowthDashboardPage = lazyRoutePage(
  () => import("@/features/growth-and-analytics/pages/GrowthDashboardPage"),
  "GrowthDashboardPage",
);
const GrowthContentPerformancePage = lazyRoutePage(
  () =>
    import(
      "@/features/growth-and-analytics/pages/GrowthContentPerformancePage"
    ),
  "GrowthContentPerformancePage",
);
const GrowthPostDetailPage = lazyRoutePage(
  () => import("@/features/growth-and-analytics/pages/GrowthPostDetailPage"),
  "GrowthPostDetailPage",
);
const GrowthCampaignAnalyticsPage = lazyRoutePage(
  () =>
    import("@/features/growth-and-analytics/pages/GrowthCampaignAnalyticsPage"),
  "GrowthCampaignAnalyticsPage",
);
const GrowthCampaignDetailPage = lazyRoutePage(
  () =>
    import("@/features/growth-and-analytics/pages/GrowthCampaignDetailPage"),
  "GrowthCampaignDetailPage",
);
const GrowthCampaignLearningPage = lazyRoutePage(
  () =>
    import("@/features/growth-and-analytics/pages/GrowthCampaignLearningPage"),
  "GrowthCampaignLearningPage",
);
const GrowthCampaignChangesPage = lazyRoutePage(
  () =>
    import("@/features/growth-and-analytics/pages/GrowthCampaignChangesPage"),
  "GrowthCampaignChangesPage",
);
const GrowthCampaignTabPlaceholderPage = lazyRoutePage(
  () =>
    import(
      "@/features/growth-and-analytics/pages/GrowthCampaignTabPlaceholderPage"
    ),
  "GrowthCampaignTabPlaceholderPage",
);
const GrowthAdsetDetailPage = lazyRoutePage(
  () => import("@/features/growth-and-analytics/pages/GrowthAdsetDetailPage"),
  "GrowthAdsetDetailPage",
);
const GrowthAdsetLearningPage = lazyRoutePage(
  () => import("@/features/growth-and-analytics/pages/GrowthAdsetLearningPage"),
  "GrowthAdsetLearningPage",
);
const GrowthAdDetailPage = lazyRoutePage(
  () => import("@/features/growth-and-analytics/pages/GrowthAdDetailPage"),
  "GrowthAdDetailPage",
);
const GrowthAdLearningPage = lazyRoutePage(
  () => import("@/features/growth-and-analytics/pages/GrowthAdLearningPage"),
  "GrowthAdLearningPage",
);
const GrowthCustomReportBuilderPage = lazyRoutePage(
  () =>
    import(
      "@/features/growth-and-analytics/pages/GrowthCustomReportBuilderPage"
    ),
  "GrowthCustomReportBuilderPage",
);
const GrowthReportsPage = lazyRoutePage(
  () => import("@/features/growth-and-analytics/pages/GrowthReportsPage"),
  "GrowthReportsPage",
);
const GrowthManageAccountsPage = lazyRoutePage(
  () =>
    import("@/features/growth-and-analytics/pages/GrowthManageAccountsPage"),
  "GrowthManageAccountsPage",
);
const AuthPage = lazyRoutePage(
  () => import("@/features/auth/pages/AuthPage"),
  "AuthPage",
);
const OAuthCallbackPage = lazyRoutePage(
  () => import("@/features/auth/pages/OAuthCallbackPage"),
  "OAuthCallbackPage",
);
const UserPortalPage = lazyRoutePage(
  () => import("@/features/user-portal/pages/UserPortalPage"),
  "UserPortalPage",
);
const TeamDashboardPage = lazyRoutePage(
  () => import("@/features/team-portal/pages/TeamDashboardPage"),
  "TeamDashboardPage",
);
const PostsManagementPage = lazyRoutePage(
  () => import("@/features/posts-management/pages/PostsManagementPage"),
  "PostsManagementPage",
);
const AddPostsPage = lazyRoutePage(
  () => import("@/features/posts-management/pages/AddPostsPage"),
  "AddPostsPage",
);
const PostsDayPage = lazyRoutePage(
  () => import("@/features/posts-management/pages/PostsDayPage"),
  "PostsDayPage",
);
const PostDetailPage = lazyRoutePage(
  () => import("@/features/posts-management/pages/PostDetailPage"),
  "PostDetailPage",
);
const ProjectsManagementPage = lazyRoutePage(
  () => import("@/features/projects-management/pages/ProjectsManagementPage"),
  "ProjectsManagementPage",
);
const ProjectCommitmentsPage = lazyRoutePage(
  () => import("@/features/projects-management/pages/ProjectCommitmentsPage"),
  "ProjectCommitmentsPage",
);
const ProjectDetailPage = lazyRoutePage(
  () => import("@/features/projects-management/pages/ProjectDetailPage"),
  "ProjectDetailPage",
);
const OtherProjectsManagementPage = lazyRoutePage(
  () =>
    import(
      "@/features/other-projects/pages/OtherProjectsManagementPage"
    ),
  "OtherProjectsManagementPage",
);
const OtherProjectDetailPage = lazyRoutePage(
  () => import("@/features/other-projects/pages/OtherProjectDetailPage"),
  "OtherProjectDetailPage",
);
const DevProjectsManagementPage = lazyRoutePage(
  () =>
    import(
      "@/features/development-projects/pages/DevProjectsManagementPage"
    ),
  "DevProjectsManagementPage",
);
const DevProjectDetailPage = lazyRoutePage(
  () => import("@/features/development-projects/pages/DevProjectDetailPage"),
  "DevProjectDetailPage",
);
const ClientsManagementPage = lazyRoutePage(
  () => import("@/features/clients-management/pages/ClientsManagementPage"),
  "ClientsManagementPage",
);
const ClientDetailPage = lazyRoutePage(
  () => import("@/features/clients-management/pages/ClientDetailPage"),
  "ClientDetailPage",
);
const TeamManagementPage = lazyRoutePage(
  () => import("@/features/team-management/pages/TeamManagementPage"),
  "TeamManagementPage",
);
const TeamMemberDetailPage = lazyRoutePage(
  () => import("@/features/team-management/pages/TeamMemberDetailPage"),
  "TeamMemberDetailPage",
);
const AnalyticsPage = lazyRoutePage(
  () => import("@/features/analytics/pages/AnalyticsPage"),
  "AnalyticsPage",
);
const ReportsPage = lazyRoutePage(
  () => import("@/features/reports/pages/ReportsPage"),
  "ReportsPage",
);
const ClientReportPage = lazyRoutePage(
  () => import("@/features/reports/pages/ClientReportPage"),
  "ClientReportPage",
);
const AccountPage = lazyRoutePage(
  () => import("@/features/account/pages/AccountPage"),
  "AccountPage",
);
const SettingsPage = lazyRoutePage(
  () => import("@/features/settings/pages/SettingsPage"),
  "SettingsPage",
);
const NotificationsPage = lazyRoutePage(
  () => import("@/features/notifications/pages/NotificationsPage"),
  "NotificationsPage",
);
const ProductionPlannerPage = lazyRoutePage(
  () => import("@/features/production-planner/pages/ProductionPlannerPage"),
  "ProductionPlannerPage",
);
const ShootBookingsPage = lazyRoutePage(
  () => import("@/features/shoot-bookings/pages/ShootBookingsPage"),
  "ShootBookingsPage",
);
const TasksManagementPage = lazyRoutePage(
  () => import("@/features/tasks-management/pages/TasksManagementPage"),
  "TasksManagementPage",
);
const TaskDetailPage = lazyRoutePage(
  () => import("@/features/tasks-management/pages/TaskDetailPage"),
  "TaskDetailPage",
);
const SubtaskDetailPage = lazyRoutePage(
  () => import("@/features/tasks-management/pages/SubtaskDetailPage"),
  "SubtaskDetailPage",
);
const LeadsManagementPage = lazyRoutePage(
  () => import("@/features/crm/pages/LeadsManagementPage"),
  "LeadsManagementPage",
);
const LeadDetailPage = lazyRoutePage(
  () => import("@/features/crm/pages/LeadDetailPage"),
  "LeadDetailPage",
);
const WonLeadsPage = lazyRoutePage(
  () => import("@/features/crm/pages/WonLeadsPage"),
  "WonLeadsPage",
);
const MyDayPage = lazyRoutePage(
  () => import("@/features/crm/pages/MyDayPage"),
  "MyDayPage",
);
const ProductionPlanDetailPage = lazyRoutePage(
  () =>
    import("@/features/production-planner/pages/ProductionPlanDetailPage"),
  "ProductionPlanDetailPage",
);
const ClientDashboardPage = lazyRoutePage(
  () => import("@/features/client-portal/pages/ClientDashboardPage"),
  "ClientDashboardPage",
);
const ClientPostsPage = lazyRoutePage(
  () => import("@/features/client-portal/pages/ClientPostsPage"),
  "ClientPostsPage",
);
const ClientGrowthOutlet = lazyRoutePage(
  () => import("@/features/client-portal/pages/ClientGrowthOutlet"),
  "ClientGrowthOutlet",
);
const ClientAccountPage = lazyRoutePage(
  () => import("@/features/client-portal/pages/ClientAccountPage"),
  "ClientAccountPage",
);
const ClientProjectsPage = lazyRoutePage(
  () => import("@/features/client-portal/pages/ClientProjectsPage"),
  "ClientProjectsPage",
);
const ClientProjectDetailPage = lazyRoutePage(
  () => import("@/features/client-portal/pages/ClientProjectDetailPage"),
  "ClientProjectDetailPage",
);
const ClientDevProjectDetailPage = lazyRoutePage(
  () => import("@/features/client-portal/pages/ClientDevProjectDetailPage"),
  "ClientDevProjectDetailPage",
);
const ClientOtherProjectDetailPage = lazyRoutePage(
  () => import("@/features/client-portal/pages/ClientOtherProjectDetailPage"),
  "ClientOtherProjectDetailPage",
);
const ClientProductionPlannerPage = lazyRoutePage(
  () => import("@/features/client-portal/pages/ClientProductionPlannerPage"),
  "ClientProductionPlannerPage",
);
const ClientProductionPlanDetailPage = lazyRoutePage(
  () => import("@/features/client-portal/pages/ClientProductionPlanDetailPage"),
  "ClientProductionPlanDetailPage",
);
const ClientShootBookingsPage = lazyRoutePage(
  () => import("@/features/client-portal/pages/ClientShootBookingsPage"),
  "ClientShootBookingsPage",
);
const ClientTasksPage = lazyRoutePage(
  () => import("@/features/client-portal/pages/ClientTasksPage"),
  "ClientTasksPage",
);
const ClientTaskDetailPage = lazyRoutePage(
  () => import("@/features/client-portal/pages/ClientTaskDetailPage"),
  "ClientTaskDetailPage",
);
const ClientSubtaskDetailPage = lazyRoutePage(
  () => import("@/features/client-portal/pages/ClientSubtaskDetailPage"),
  "ClientSubtaskDetailPage",
);
const ShareLayout = lazyRoutePage(
  () => import("@/shared/layouts/ShareLayout"),
  "ShareLayout",
);
const SharedProjectPage = lazyRoutePage(
  () => import("@/features/share/pages/SharedProjectPage"),
  "SharedProjectPage",
);
const SharedProductionPlanPage = lazyRoutePage(
  () => import("@/features/share/pages/SharedProductionPlanPage"),
  "SharedProductionPlanPage",
);

export const router = createBrowserRouter([
  {
    path: "/",
    element: <PublicLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "about", element: <AboutPage /> },
    ],
  },
  { path: "/auth", element: <AuthPage /> },
  { path: "/auth/oauth-callback", element: <OAuthCallbackPage /> },
  {
    path: "/share",
    element: <ShareLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      { path: "project/:token", element: <SharedProjectPage /> },
      { path: "plan/:token", element: <SharedProductionPlanPage /> },
    ],
  },
  {
    path: "/user-portal",
    element: <UserRoute />,
    children: [{ index: true, element: <UserPortalPage /> }],
  },
  {
    path: "/team-portal",
    element: <TeamRoute />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        element: <TeamLayout />,
        children: [
          { index: true, element: <TeamIndexRedirect /> },
          { path: "dashboard", element: <TeamDashboardPage /> },
          {
            path: "growth-and-analytics",
            element: <GrowthAnalyticsOutlet />,
            children: [
              { index: true, element: <GrowthDashboardPage /> },
              {
                path: "content-performance",
                element: <GrowthContentPerformancePage />,
              },
              {
                path: "content-performance/posts/:postId",
                element: <GrowthPostDetailPage />,
              },
              { path: "campaigns", element: <GrowthCampaignAnalyticsPage /> },
              {
                path: "campaigns/:campaignId",
                element: <GrowthCampaignDetailPage />,
              },
              {
                path: "campaigns/:campaignId/learning",
                element: <GrowthCampaignLearningPage />,
              },
              {
                path: "campaigns/:campaignId/changes",
                element: <GrowthCampaignChangesPage />,
              },
              {
                path: "campaigns/:campaignId/alerts",
                element: <GrowthCampaignTabPlaceholderPage />,
              },
              {
                path: "campaigns/:campaignId/structure",
                element: <GrowthCampaignTabPlaceholderPage />,
              },
              {
                path: "campaigns/:campaignId/settings",
                element: <GrowthCampaignTabPlaceholderPage />,
              },
              {
                path: "campaigns/:campaignId/adsets/:adsetId",
                element: <GrowthAdsetDetailPage />,
              },
              {
                path: "campaigns/:campaignId/adsets/:adsetId/learning",
                element: <GrowthAdsetLearningPage />,
              },
              {
                path: "campaigns/:campaignId/adsets/:adsetId/ads/:adId",
                element: <GrowthAdDetailPage />,
              },
              {
                path: "campaigns/:campaignId/adsets/:adsetId/ads/:adId/learning",
                element: <GrowthAdLearningPage />,
              },
              {
                path: "custom-report",
                element: <GrowthCustomReportBuilderPage />,
              },
              { path: "reports", element: <GrowthReportsPage /> },
              {
                path: "manage-accounts",
                element: <GrowthManageAccountsPage />,
              },
            ],
          },
          { path: "posts-management", element: <PostsManagementPage /> },
          {
            path: "posts-management/day/:date",
            element: <PostsDayPage />,
          },
          {
            path: "posts-management/add-post",
            element: <AddPostsPage />,
          },
          {
            path: "posts-management/:postId",
            element: <PostDetailPage />,
          },
          { path: "notifications", element: <NotificationsPage /> },
          {
            path: "post-approvals",
            element: <Navigate to="/team-portal/notifications" replace />,
          },
          { path: "tasks-management", element: <TasksManagementPage /> },
          {
            path: "tasks-management/:taskId/subtasks/:subtaskId",
            element: <SubtaskDetailPage />,
          },
          {
            path: "tasks-management/:taskId",
            element: <TaskDetailPage />,
          },
          {
            path: "crm",
            element: <CrmAccessGate />,
            children: [
              { index: true, element: <Navigate to="my-day" replace /> },
              { path: "leads", element: <LeadsManagementPage /> },
              { path: "leads/:leadId", element: <LeadDetailPage /> },
              { path: "won", element: <WonLeadsPage /> },
              { path: "my-day", element: <MyDayPage /> },
              { path: "contact", element: <Navigate to="/team-portal/crm/won" replace /> },
            ],
          },
          { path: "production-planner", element: <ProductionPlannerPage /> },
          {
            path: "production-planner/:planId",
            element: <ProductionPlanDetailPage />,
          },
          { path: "shoot-bookings", element: <ShootBookingsPage /> },
          { path: "projects-management", element: <ProjectsManagementPage /> },
          {
            path: "projects-management/:projectId",
            element: <ProjectDetailPage />,
          },
          {
            path: "project-commitments",
            element: <ProjectCommitmentsPage />,
          },
          {
            path: "other-projects-management",
            element: <OtherProjectsManagementPage />,
          },
          {
            path: "other-projects-management/:projectId",
            element: <OtherProjectDetailPage />,
          },
          {
            path: "dev-projects-management",
            element: <DevProjectsManagementPage />,
          },
          {
            path: "dev-projects-management/:projectId",
            element: <DevProjectDetailPage />,
          },
          { path: "clients-management", element: <ClientsManagementPage /> },
          {
            path: "clients-management/:clientId",
            element: <ClientDetailPage />,
          },
          { path: "team-management", element: <TeamManagementPage /> },
          {
            path: "team-management/:memberId",
            element: <TeamMemberDetailPage />,
          },
          { path: "analytics", element: <AnalyticsPage /> },
          { path: "reports", element: <ReportsPage /> },
          { path: "reports/:clientName", element: <ClientReportPage /> },
          { path: "account", element: <AccountPage /> },
          {
            path: "profile",
            element: <Navigate to="/team-portal/account" replace />,
          },
          { path: "settings", element: <SettingsPage /> },
        ],
      },
    ],
  },
  {
    path: "/client-portal",
    element: <ClientRoute />,
    children: [
      { index: true, element: <Navigate to="dashboard" replace /> },
      {
        element: <ClientLayout />,
        children: [
          { path: "dashboard", element: <ClientDashboardPage /> },
          { path: "projects", element: <ClientProjectsPage /> },
          {
            path: "projects/:projectId",
            element: <ClientProjectDetailPage />,
          },
          {
            path: "dev-projects/:projectId",
            element: <ClientDevProjectDetailPage />,
          },
          {
            path: "other-projects/:projectId",
            element: <ClientOtherProjectDetailPage />,
          },
          { path: "posts", element: <ClientPostsPage /> },
          { path: "tasks-management", element: <ClientTasksPage /> },
          {
            path: "tasks-management/:taskId/subtasks/:subtaskId",
            element: <ClientSubtaskDetailPage />,
          },
          {
            path: "tasks-management/:taskId",
            element: <ClientTaskDetailPage />,
          },
          {
            path: "production-planner",
            element: <ClientProductionPlannerPage />,
          },
          {
            path: "production-planner/:planId",
            element: <ClientProductionPlanDetailPage />,
          },
          { path: "shoot-bookings", element: <ClientShootBookingsPage /> },
          {
            path: "growth-and-analytics",
            element: <ClientGrowthOutlet />,
            children: [
              { index: true, element: <GrowthDashboardPage /> },
              {
                path: "content-performance",
                element: <GrowthContentPerformancePage />,
              },
              {
                path: "content-performance/posts/:postId",
                element: <GrowthPostDetailPage />,
              },
              { path: "campaigns", element: <GrowthCampaignAnalyticsPage /> },
              {
                path: "campaigns/:campaignId",
                element: <GrowthCampaignDetailPage />,
              },
              {
                path: "campaigns/:campaignId/learning",
                element: <GrowthCampaignLearningPage />,
              },
              {
                path: "campaigns/:campaignId/changes",
                element: <GrowthCampaignChangesPage />,
              },
              {
                path: "campaigns/:campaignId/alerts",
                element: <GrowthCampaignTabPlaceholderPage />,
              },
              {
                path: "campaigns/:campaignId/structure",
                element: <GrowthCampaignTabPlaceholderPage />,
              },
              {
                path: "campaigns/:campaignId/settings",
                element: <GrowthCampaignTabPlaceholderPage />,
              },
              {
                path: "campaigns/:campaignId/adsets/:adsetId",
                element: <GrowthAdsetDetailPage />,
              },
              {
                path: "campaigns/:campaignId/adsets/:adsetId/learning",
                element: <GrowthAdsetLearningPage />,
              },
              {
                path: "campaigns/:campaignId/adsets/:adsetId/ads/:adId",
                element: <GrowthAdDetailPage />,
              },
              {
                path: "campaigns/:campaignId/adsets/:adsetId/ads/:adId/learning",
                element: <GrowthAdLearningPage />,
              },
              { path: "reports", element: <GrowthReportsPage /> },
            ],
          },
          { path: "account", element: <ClientAccountPage /> },
        ],
      },
    ],
  },
  { path: "*", element: <NotFoundPage /> },
]);
