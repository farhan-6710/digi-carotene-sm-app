import { lazyPage } from "@/app/lazyPage";
import { adsRoutes, socialMediaRoutes } from "@/app/routes/growthRoutes";
import { NoScreenNotice } from "@/components/auth/NoScreenNotice";
import { PermissionRoute } from "@/components/auth/PermissionRoute";
import { TeamIndexRedirect } from "@/components/auth/TeamIndexRedirect";
import { TeamRoute } from "@/components/auth/TeamRoute";
import { TEAM_PORTAL_BASE_PATH } from "@/constants/routes/portalRoutes";
import { RouteErrorPage } from "@/pages/RouteErrorPage";

// Pages that open only with this permission from Settings → Roles
const withPermission = (permission, children) => ({ element: <PermissionRoute permission={permission} />, children });

// One page for a task and its subtasks, so it stays open when someone goes from one to the other
const taskPage = lazyPage(() => import("@/pages/team/TaskPage"), "TaskPage");

// Open for every team member, also without a role
const openRoutes = [
  { index: true, element: <TeamIndexRedirect /> },
  { path: "tasks/to-dos", element: lazyPage(() => import("@/pages/team/TodosPage"), "TodosPage") },
  { path: "settings/general", element: lazyPage(() => import("@/pages/team/GeneralSettingsPage"), "GeneralSettingsPage") },
  { path: "notifications", element: lazyPage(() => import("@/pages/team/NotificationsPage"), "NotificationsPage") },
  { element: <NoScreenNotice />, children: [{ path: "account", element: lazyPage(() => import("@/pages/team/AccountPage"), "AccountPage") }] },
];

// Every other page, in the order of the sidebar
const screenRoutes = [
  withPermission("dashboard.read", [{ path: "dashboard", element: lazyPage(() => import("@/pages/team/DashboardPage"), "DashboardPage") }]),
  withPermission("tasks.read", [
    { path: "tasks", element: lazyPage(() => import("@/pages/team/MyTasksPage"), "MyTasksPage") },
    { path: "tasks/all", element: lazyPage(() => import("@/pages/team/AllTasksPage"), "AllTasksPage") },
    { path: "tasks/:taskId", element: taskPage },
    { path: "tasks/:taskId/subtasks/:subtaskId", element: taskPage },
  ]),
  withPermission("posts.read", [
    { path: "posts", element: lazyPage(() => import("@/pages/team/PostsPage"), "PostsPage") },
    { path: "posts/day/:date", element: lazyPage(() => import("@/pages/team/PostsDayPage"), "PostsDayPage") },
    { path: "posts/:postId", element: lazyPage(() => import("@/pages/team/PostDetailPage"), "PostDetailPage") },
  ]),
  withPermission("posts.create", [{ path: "posts/add", element: lazyPage(() => import("@/pages/team/AddPostsPage"), "AddPostsPage") }]),
  withPermission("productionPlans.read", [
    { path: "plans", element: lazyPage(() => import("@/pages/team/ProductionPlansPage"), "ProductionPlansPage") },
    { path: "plans/:planId", element: lazyPage(() => import("@/pages/team/ProductionPlanDetailPage"), "ProductionPlanDetailPage") },
  ]),
  withPermission("shoots.read", [{ path: "shoots", element: lazyPage(() => import("@/pages/team/ShootsPage"), "ShootsPage") }]),
  withPermission("clients.read", [
    { path: "clients", element: lazyPage(() => import("@/pages/team/ClientsPage"), "ClientsPage") },
    { path: "clients/:clientId", element: lazyPage(() => import("@/pages/team/ClientDetailPage"), "ClientDetailPage") },
  ]),
  withPermission("projects.read", [
    { path: "projects", element: lazyPage(() => import("@/pages/team/SocialMediaProjectsPage"), "SocialMediaProjectsPage") },
    { path: "projects/commitments", element: lazyPage(() => import("@/pages/team/PromisedPostsPage"), "PromisedPostsPage") },
    { path: "projects/development", element: lazyPage(() => import("@/pages/team/DevelopmentProjectsPage"), "DevelopmentProjectsPage") },
    { path: "projects/development/:projectId", element: lazyPage(() => import("@/pages/team/DevProjectDetailPage"), "DevProjectDetailPage") },
    { path: "projects/other", element: lazyPage(() => import("@/pages/team/OtherProjectsPage"), "OtherProjectsPage") },
    { path: "projects/other/:projectId", element: lazyPage(() => import("@/pages/team/OtherProjectDetailPage"), "OtherProjectDetailPage") },
    { path: "projects/:projectId", element: lazyPage(() => import("@/pages/team/ProjectDetailPage"), "ProjectDetailPage") },
  ]),
  withPermission("leads.read", [
    { path: "follow-ups", element: lazyPage(() => import("@/pages/crm/FollowUpsPage"), "FollowUpsPage") },
    { path: "leads", element: lazyPage(() => import("@/pages/crm/LeadsPage"), "LeadsPage") },
    { path: "leads/board", element: lazyPage(() => import("@/pages/crm/LeadsBoardPage"), "LeadsBoardPage") },
    { path: "leads/:leadId", element: lazyPage(() => import("@/pages/crm/LeadDetailPage"), "LeadDetailPage") },
    { path: "meetings", element: lazyPage(() => import("@/pages/crm/MeetingsPage"), "MeetingsPage") },
    { path: "analytics-reports/sales", element: lazyPage(() => import("@/pages/analytics-reports/SalesReportPage"), "SalesReportPage") },
  ]),
  withPermission("reports.read", [
    { path: "analytics-reports/posts", element: lazyPage(() => import("@/pages/analytics-reports/PostsReportPage"), "PostsReportPage") },
    { path: "analytics-reports/clients", element: lazyPage(() => import("@/pages/analytics-reports/ClientsReportPage"), "ClientsReportPage") },
    { path: "analytics-reports/team", element: lazyPage(() => import("@/pages/analytics-reports/TeamReportPage"), "TeamReportPage") },
  ]),
  withPermission("team.read", [
    { path: "team", element: lazyPage(() => import("@/pages/team/TeamPage"), "TeamPage") },
    { path: "team/:memberId", element: lazyPage(() => import("@/pages/team/TeamMemberDetailPage"), "TeamMemberDetailPage") },
  ]),
  withPermission("crmSettings.read", [{ path: "settings/crm", element: lazyPage(() => import("@/pages/crm/CrmSettingsPage"), "CrmSettingsPage") }]),
  withPermission("auditLog.read", [{ path: "settings/audit-log", element: lazyPage(() => import("@/pages/team/AuditLogPage"), "AuditLogPage") }]),
  {
    element: <PermissionRoute onlyAdmin />,
    children: [
      { path: "settings/organisation", element: lazyPage(() => import("@/pages/team/OrganisationSettingsPage"), "OrganisationSettingsPage") },
      { path: "settings/roles", element: lazyPage(() => import("@/pages/team/RolesPage"), "RolesPage") },
    ],
  },
];

// The pages with the button of Pulse, the assistant
const pulseRoutes = [
  withPermission("results.read", [
    { path: "social-media", children: socialMediaRoutes },
    { path: "ads", children: adsRoutes },
    { path: "settings/connected-accounts", element: lazyPage(() => import("@/pages/growth/ConnectedAccountsPage"), "ConnectedAccountsPage") },
  ]),
  withPermission("reports.read", [{ path: "analytics-reports/client-report", element: lazyPage(() => import("@/pages/analytics-reports/ClientReportPdfPage"), "ClientReportPdfPage") }]),
];

// Team portal (`/team-portal/*`)
export const teamRoutes = {
  path: TEAM_PORTAL_BASE_PATH,
  element: <TeamRoute />,
  errorElement: <RouteErrorPage />,
  children: [
    {
      element: lazyPage(() => import("@/components/layout/TeamLayout"), "TeamLayout"),
      children: [
        ...openRoutes,
        ...screenRoutes,
        { element: lazyPage(() => import("@/pages/growth/PagesWithPulse"), "PagesWithPulse"), children: pulseRoutes },
      ],
    },
  ],
};
