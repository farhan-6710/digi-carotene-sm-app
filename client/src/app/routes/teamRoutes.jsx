import * as P from "@/app/routes/teamPages";
import { adsRoutes, socialMediaRoutes } from "@/app/routes/growthRoutes";
import { CrmRoute } from "@/components/auth/CrmRoute";
import { TeamIndexRedirect } from "@/components/auth/TeamIndexRedirect";
import { TeamRoute } from "@/components/auth/TeamRoute";
import { TEAM_PORTAL_BASE_PATH } from "@/constants/routes/portalRoutes";
import { RouteErrorPage } from "@/pages/RouteErrorPage";

// The pages about sales, only for roles that may read the CRM
const crmRoutes = [
  { path: "follow-ups", element: <P.FollowUpsPage /> },
  { path: "leads", element: <P.LeadsPage /> },
  { path: "leads/board", element: <P.LeadsBoardPage /> },
  { path: "leads/:leadId", element: <P.LeadDetailPage /> },
  { path: "meetings", element: <P.MeetingsPage /> },
  { path: "analytics-reports/sales", element: <P.SalesReportPage /> },
  { path: "settings/crm", element: <P.CrmSettingsPage /> },
];

// The pages with the button of Pulse, the assistant
const pulseRoutes = [
  { path: "social-media", children: socialMediaRoutes },
  { path: "ads", children: adsRoutes },
  { path: "analytics-reports/client-report", element: <P.ClientReportPdfPage /> },
  { path: "settings/connected-accounts", element: <P.ConnectedAccountsPage /> },
];

// Everything else, in the order of the sidebar
const teamPageRoutes = [
  { index: true, element: <TeamIndexRedirect /> },
  { path: "dashboard", element: <P.DashboardPage /> },
  { path: "tasks", element: <P.MyTasksPage /> },
  { path: "tasks/all", element: <P.AllTasksPage /> },
  { path: "tasks/to-dos", element: <P.TodosPage /> },
  { path: "tasks/:taskId", element: <P.TaskPage /> },
  { path: "tasks/:taskId/subtasks/:subtaskId", element: <P.TaskPage /> },
  { path: "posts", element: <P.PostsPage /> },
  { path: "posts/add", element: <P.AddPostsPage /> },
  { path: "posts/day/:date", element: <P.PostsDayPage /> },
  { path: "posts/:postId", element: <P.PostDetailPage /> },
  { path: "plans", element: <P.ProductionPlansPage /> },
  { path: "plans/:planId", element: <P.ProductionPlanDetailPage /> },
  { path: "shoots", element: <P.ShootsPage /> },
  { path: "clients", element: <P.ClientsPage /> },
  { path: "clients/:clientId", element: <P.ClientDetailPage /> },
  { path: "projects", element: <P.SocialMediaProjectsPage /> },
  { path: "projects/commitments", element: <P.PromisedPostsPage /> },
  { path: "projects/development", element: <P.DevelopmentProjectsPage /> },
  { path: "projects/development/:projectId", element: <P.DevProjectDetailPage /> },
  { path: "projects/other", element: <P.OtherProjectsPage /> },
  { path: "projects/other/:projectId", element: <P.OtherProjectDetailPage /> },
  { path: "projects/:projectId", element: <P.ProjectDetailPage /> },
  { path: "analytics-reports/posts", element: <P.PostsReportPage /> },
  { path: "analytics-reports/clients", element: <P.ClientsReportPage /> },
  { path: "analytics-reports/team", element: <P.TeamReportPage /> },
  { path: "team", element: <P.TeamPage /> },
  { path: "team/:memberId", element: <P.TeamMemberDetailPage /> },
  { path: "settings/general", element: <P.GeneralSettingsPage /> },
  { path: "settings/audit-log", element: <P.AuditLogPage /> },
  { path: "notifications", element: <P.NotificationsPage /> },
  { path: "account", element: <P.AccountPage /> },
];

// Team portal (`/team-portal/*`). Old addresses redirect in OldAddressRedirect
export const teamRoutes = {
  path: TEAM_PORTAL_BASE_PATH,
  element: <TeamRoute />,
  errorElement: <RouteErrorPage />,
  children: [
    {
      element: <P.TeamLayout />,
      children: [
        ...teamPageRoutes,
        { element: <P.PagesWithPulse />, children: pulseRoutes },
        { element: <CrmRoute />, children: crmRoutes },
      ],
    },
  ],
};
