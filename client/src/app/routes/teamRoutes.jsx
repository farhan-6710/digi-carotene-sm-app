import { lazyPage } from "@/app/lazyPage";
import { adsRoutes, socialMediaRoutes } from "@/app/routes/resultsRoutes";
import { NoScreenNotice } from "@/components/auth/NoScreenNotice";
import { PermissionRoute } from "@/components/auth/PermissionRoute";
import { PortalRoute } from "@/components/auth/PortalRoute";
import { TeamIndexRedirect } from "@/components/auth/TeamIndexRedirect";
import { TEAM_PORTAL_BASE_PATH } from "@/constants/routes/portalRoutes";
import { RouteErrorPage } from "@/pages/RouteErrorPage";

// One page for a task and its subtasks, so it stays open when someone goes from one to the other
const taskPage = lazyPage(() => import("@/pages/team/TaskPage"), "TaskPage");

// Every page of the team portal. handle: who may open it, checked by PermissionRoute. permission: from Settings → Roles.
// onlyAdmin: only admins. onlyAppOwner: only the owner of the app, checked by PortalRoute
const pages = [
  // Open for every team member, also without a role
  { index: true, element: <TeamIndexRedirect /> },
  { path: "tasks/to-dos", element: lazyPage(() => import("@/pages/team/TodosPage"), "TodosPage") },
  { path: "settings/general", element: lazyPage(() => import("@/pages/team/GeneralSettingsPage"), "GeneralSettingsPage") },
  { path: "notifications", element: lazyPage(() => import("@/pages/team/NotificationsPage"), "NotificationsPage") },
  { path: "account", element: <><NoScreenNotice />{lazyPage(() => import("@/pages/team/AccountPage"), "AccountPage")}</> },

  // In the order of the sidebar
  { path: "dashboard", handle: { permission: "dashboard.read" }, element: lazyPage(() => import("@/pages/team/DashboardPage"), "DashboardPage") },
  { path: "tasks", handle: { permission: "tasks.read" }, element: lazyPage(() => import("@/pages/team/MyTasksPage"), "MyTasksPage") },
  { path: "tasks/all", handle: { permission: "tasks.read" }, element: lazyPage(() => import("@/pages/team/AllTasksPage"), "AllTasksPage") },
  { path: "tasks/:taskId", handle: { permission: "tasks.read" }, element: taskPage },
  { path: "tasks/:taskId/subtasks/:subtaskId", handle: { permission: "tasks.read" }, element: taskPage },
  { path: "posts", handle: { permission: "posts.read" }, element: lazyPage(() => import("@/pages/team/PostsPage"), "PostsPage") },
  { path: "posts/day/:date", handle: { permission: "posts.read" }, element: lazyPage(() => import("@/pages/team/PostsDayPage"), "PostsDayPage") },
  { path: "posts/:postId", handle: { permission: "posts.read" }, element: lazyPage(() => import("@/pages/team/PostDetailPage"), "PostDetailPage") },
  { path: "posts/add", handle: { permission: "posts.create" }, element: lazyPage(() => import("@/pages/team/AddPostsPage"), "AddPostsPage") },
  { path: "plans", handle: { permission: "productionPlans.read" }, element: lazyPage(() => import("@/pages/team/ProductionPlansPage"), "ProductionPlansPage") },
  { path: "plans/:planId", handle: { permission: "productionPlans.read" }, element: lazyPage(() => import("@/pages/team/ProductionPlanDetailPage"), "ProductionPlanDetailPage") },
  { path: "shoots", handle: { permission: "shoots.read" }, element: lazyPage(() => import("@/pages/team/ShootsPage"), "ShootsPage") },
  { path: "clients", handle: { permission: "clients.read" }, element: lazyPage(() => import("@/pages/team/ClientsPage"), "ClientsPage") },
  { path: "clients/:clientId", handle: { permission: "clients.read" }, element: lazyPage(() => import("@/pages/team/ClientDetailPage"), "ClientDetailPage") },
  { path: "projects", handle: { permission: "projects.read" }, element: lazyPage(() => import("@/pages/team/SocialMediaProjectsPage"), "SocialMediaProjectsPage") },
  { path: "projects/commitments", handle: { permission: "projects.read" }, element: lazyPage(() => import("@/pages/team/PromisedPostsPage"), "PromisedPostsPage") },
  { path: "projects/development", handle: { permission: "projects.read" }, element: lazyPage(() => import("@/pages/team/DevProjectsPage"), "DevProjectsPage") },
  { path: "projects/development/:projectId", handle: { permission: "projects.read" }, element: lazyPage(() => import("@/pages/team/DevProjectDetailPage"), "DevProjectDetailPage") },
  { path: "projects/other", handle: { permission: "projects.read" }, element: lazyPage(() => import("@/pages/team/OtherProjectsPage"), "OtherProjectsPage") },
  { path: "projects/other/:projectId", handle: { permission: "projects.read" }, element: lazyPage(() => import("@/pages/team/OtherProjectDetailPage"), "OtherProjectDetailPage") },
  { path: "projects/:projectId", handle: { permission: "projects.read" }, element: lazyPage(() => import("@/pages/team/SocialMediaProjectDetailPage"), "SocialMediaProjectDetailPage") },
  { path: "follow-ups", handle: { permission: "leads.read" }, element: lazyPage(() => import("@/pages/follow-ups/FollowUpsPage"), "FollowUpsPage") },
  { path: "leads", handle: { permission: "leads.read" }, element: lazyPage(() => import("@/pages/leads/LeadsPage"), "LeadsPage") },
  { path: "leads/board", handle: { permission: "leads.read" }, element: lazyPage(() => import("@/pages/leads/LeadsBoardPage"), "LeadsBoardPage") },
  { path: "leads/:leadId", handle: { permission: "leads.read" }, element: lazyPage(() => import("@/pages/leads/LeadDetailPage"), "LeadDetailPage") },
  { path: "meetings", handle: { permission: "leads.read" }, element: lazyPage(() => import("@/pages/meetings/MeetingsPage"), "MeetingsPage") },
  { path: "analytics-reports/sales", handle: { permission: "leads.read" }, element: lazyPage(() => import("@/pages/analytics-reports/SalesReportPage"), "SalesReportPage") },
  { path: "analytics-reports/posts", handle: { permission: "reports.read" }, element: lazyPage(() => import("@/pages/analytics-reports/PostsReportPage"), "PostsReportPage") },
  { path: "analytics-reports/clients", handle: { permission: "reports.read" }, element: lazyPage(() => import("@/pages/analytics-reports/ClientsReportPage"), "ClientsReportPage") },
  { path: "analytics-reports/team", handle: { permission: "reports.read" }, element: lazyPage(() => import("@/pages/analytics-reports/TeamReportPage"), "TeamReportPage") },
  { path: "team", handle: { permission: "team.read" }, element: lazyPage(() => import("@/pages/team/TeamPage"), "TeamPage") },
  { path: "team/:memberId", handle: { permission: "team.read" }, element: lazyPage(() => import("@/pages/team/TeamMemberDetailPage"), "TeamMemberDetailPage") },
  { path: "settings/crm", handle: { permission: "crmSettings.read" }, element: lazyPage(() => import("@/pages/crm-settings/CrmSettingsPage"), "CrmSettingsPage") },
  { path: "settings/audit-log", handle: { permission: "auditLog.read" }, element: lazyPage(() => import("@/pages/team/AuditLogPage"), "AuditLogPage") },
  { path: "settings/organisation", handle: { onlyAdmin: true }, element: lazyPage(() => import("@/pages/team/OrganisationSettingsPage"), "OrganisationSettingsPage") },
  { path: "settings/roles", handle: { onlyAdmin: true }, element: lazyPage(() => import("@/pages/team/RolesPage"), "RolesPage") },
  { path: "organisations", handle: { onlyAppOwner: true }, element: lazyPage(() => import("@/pages/team/OrganisationsPage"), "OrganisationsPage") },

  // The pages with the button of Pulse, the assistant
  {
    element: lazyPage(() => import("@/pages/results/PagesWithPulse"), "PagesWithPulse"),
    children: [
      { path: "social-media", handle: { permission: "results.read" }, children: socialMediaRoutes },
      { path: "ads", handle: { permission: "results.read" }, children: adsRoutes },
      { path: "settings/connected-accounts", handle: { permission: "results.read" }, element: lazyPage(() => import("@/pages/results/ConnectedAccountsPage"), "ConnectedAccountsPage") },
      { path: "analytics-reports/client-report", handle: { permission: "reports.read" }, element: lazyPage(() => import("@/pages/analytics-reports/ClientReportPdfPage"), "ClientReportPdfPage") },
    ],
  },
];

// Team portal (`/team-portal/*`)
export const teamRoutes = {
  path: TEAM_PORTAL_BASE_PATH,
  element: <PortalRoute portal="team" />,
  errorElement: <RouteErrorPage />,
  children: [
    {
      element: lazyPage(() => import("@/components/layout/TeamLayout"), "TeamLayout"),
      children: [{ element: <PermissionRoute />, children: pages }],
    },
  ],
};
