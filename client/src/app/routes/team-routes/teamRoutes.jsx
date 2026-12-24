import { lazyPage } from "@/app/lazyPage";
import { CrmRoute } from "@/components/auth/CrmRoute";
import { TeamIndexRedirect } from "@/components/auth/TeamIndexRedirect";
import { TeamRoute } from "@/components/auth/TeamRoute";
import { TEAM_PORTAL_BASE_PATH } from "@/constants/routes/portalRoutes";
import { RouteErrorPage } from "@/pages/RouteErrorPage";

const adset = ":campaignId/adsets/:adsetId";
const ad = `${adset}/ads/:adId`;

// The social media pages, in both portals
export const socialMediaRoutes = [
  { index: true, element: lazyPage(() => import("@/pages/growth/SocialMediaPage"), "SocialMediaPage") },
  { path: "posts", element: lazyPage(() => import("@/pages/growth/SocialMediaPostsPage"), "SocialMediaPostsPage") },
  { path: "posts/:postId", element: lazyPage(() => import("@/pages/growth/SocialMediaPostPage"), "SocialMediaPostPage") },
];

// The ads pages, in both portals: campaigns, ad sets, ads and what was learned from each
export const adsRoutes = [
  { index: true, element: lazyPage(() => import("@/pages/growth/AdsPage"), "AdsPage") },
  { path: ":campaignId", element: lazyPage(() => import("@/pages/growth/CampaignPage"), "CampaignPage") },
  { path: ":campaignId/learning", element: lazyPage(() => import("@/pages/growth/CampaignLearningPage"), "CampaignLearningPage") },
  { path: adset, element: lazyPage(() => import("@/pages/growth/AdsetPage"), "AdsetPage") },
  { path: `${adset}/learning`, element: lazyPage(() => import("@/pages/growth/AdsetLearningPage"), "AdsetLearningPage") },
  { path: ad, element: lazyPage(() => import("@/pages/growth/AdPage"), "AdPage") },
  { path: `${ad}/learning`, element: lazyPage(() => import("@/pages/growth/AdLearningPage"), "AdLearningPage") },
];

// The pages about sales, only for roles that may read the CRM
const crmRoutes = [
  { path: "follow-ups", element: lazyPage(() => import("@/pages/crm/FollowUpsPage"), "FollowUpsPage") },
  { path: "leads", element: lazyPage(() => import("@/pages/crm/LeadsPage"), "LeadsPage") },
  { path: "leads/board", element: lazyPage(() => import("@/pages/crm/LeadsBoardPage"), "LeadsBoardPage") },
  { path: "leads/:leadId", element: lazyPage(() => import("@/pages/crm/LeadDetailPage"), "LeadDetailPage") },
  { path: "meetings", element: lazyPage(() => import("@/pages/crm/MeetingsPage"), "MeetingsPage") },
  { path: "analytics-reports/sales", element: lazyPage(() => import("@/pages/analytics-reports/SalesReportPage"), "SalesReportPage") },
  { path: "settings/crm", element: lazyPage(() => import("@/pages/crm/CrmSettingsPage"), "CrmSettingsPage") },
];

// The pages with the button of Pulse, the assistant
const pulseRoutes = [
  { path: "social-media", children: socialMediaRoutes },
  { path: "ads", children: adsRoutes },
  { path: "analytics-reports/client-report", element: lazyPage(() => import("@/pages/analytics-reports/ClientReportPdfPage"), "ClientReportPdfPage") },
  { path: "settings/connected-accounts", element: lazyPage(() => import("@/pages/growth/ConnectedAccountsPage"), "ConnectedAccountsPage") },
];

// One page for a task and its subtasks, so it stays open when someone goes from one to the other
const taskPage = lazyPage(() => import("@/pages/team/TaskPage"), "TaskPage");

// Everything else, in the order of the sidebar
const teamPageRoutes = [
  { index: true, element: <TeamIndexRedirect /> },
  { path: "dashboard", element: lazyPage(() => import("@/pages/team/DashboardPage"), "DashboardPage") },
  { path: "tasks", element: lazyPage(() => import("@/pages/team/MyTasksPage"), "MyTasksPage") },
  { path: "tasks/all", element: lazyPage(() => import("@/pages/team/AllTasksPage"), "AllTasksPage") },
  { path: "tasks/to-dos", element: lazyPage(() => import("@/pages/team/TodosPage"), "TodosPage") },
  { path: "tasks/:taskId", element: taskPage },
  { path: "tasks/:taskId/subtasks/:subtaskId", element: taskPage },
  { path: "posts", element: lazyPage(() => import("@/pages/team/PostsPage"), "PostsPage") },
  { path: "posts/add", element: lazyPage(() => import("@/pages/team/AddPostsPage"), "AddPostsPage") },
  { path: "posts/day/:date", element: lazyPage(() => import("@/pages/team/PostsDayPage"), "PostsDayPage") },
  { path: "posts/:postId", element: lazyPage(() => import("@/pages/team/PostDetailPage"), "PostDetailPage") },
  { path: "plans", element: lazyPage(() => import("@/pages/team/ProductionPlansPage"), "ProductionPlansPage") },
  { path: "plans/:planId", element: lazyPage(() => import("@/pages/team/ProductionPlanDetailPage"), "ProductionPlanDetailPage") },
  { path: "shoots", element: lazyPage(() => import("@/pages/team/ShootsPage"), "ShootsPage") },
  { path: "clients", element: lazyPage(() => import("@/pages/team/ClientsPage"), "ClientsPage") },
  { path: "clients/:clientId", element: lazyPage(() => import("@/pages/team/ClientDetailPage"), "ClientDetailPage") },
  { path: "projects", element: lazyPage(() => import("@/pages/team/SocialMediaProjectsPage"), "SocialMediaProjectsPage") },
  { path: "projects/commitments", element: lazyPage(() => import("@/pages/team/PromisedPostsPage"), "PromisedPostsPage") },
  { path: "projects/development", element: lazyPage(() => import("@/pages/team/DevelopmentProjectsPage"), "DevelopmentProjectsPage") },
  { path: "projects/development/:projectId", element: lazyPage(() => import("@/pages/team/DevProjectDetailPage"), "DevProjectDetailPage") },
  { path: "projects/other", element: lazyPage(() => import("@/pages/team/OtherProjectsPage"), "OtherProjectsPage") },
  { path: "projects/other/:projectId", element: lazyPage(() => import("@/pages/team/OtherProjectDetailPage"), "OtherProjectDetailPage") },
  { path: "projects/:projectId", element: lazyPage(() => import("@/pages/team/ProjectDetailPage"), "ProjectDetailPage") },
  { path: "analytics-reports/posts", element: lazyPage(() => import("@/pages/analytics-reports/PostsReportPage"), "PostsReportPage") },
  { path: "analytics-reports/clients", element: lazyPage(() => import("@/pages/analytics-reports/ClientsReportPage"), "ClientsReportPage") },
  { path: "analytics-reports/team", element: lazyPage(() => import("@/pages/analytics-reports/TeamReportPage"), "TeamReportPage") },
  { path: "team", element: lazyPage(() => import("@/pages/team/TeamPage"), "TeamPage") },
  { path: "team/:memberId", element: lazyPage(() => import("@/pages/team/TeamMemberDetailPage"), "TeamMemberDetailPage") },
  { path: "settings/general", element: lazyPage(() => import("@/pages/team/GeneralSettingsPage"), "GeneralSettingsPage") },
  { path: "settings/audit-log", element: lazyPage(() => import("@/pages/team/AuditLogPage"), "AuditLogPage") },
  { path: "notifications", element: lazyPage(() => import("@/pages/team/NotificationsPage"), "NotificationsPage") },
  { path: "account", element: lazyPage(() => import("@/pages/team/AccountPage"), "AccountPage") },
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
        ...teamPageRoutes,
        { element: lazyPage(() => import("@/pages/growth/PagesWithPulse"), "PagesWithPulse"), children: pulseRoutes },
        { element: <CrmRoute />, children: crmRoutes },
      ],
    },
  ],
};
