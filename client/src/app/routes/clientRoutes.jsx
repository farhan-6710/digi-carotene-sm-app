import { lazyPage } from "@/app/lazyPage";
import { adsRoutes, socialMediaRoutes } from "@/app/routes/resultsRoutes";
import { PortalRoute } from "@/components/auth/PortalRoute";
import { Redirect } from "@/components/auth/Redirect";
import { CLIENT_HOME } from "@/constants/routes/authRoutes";
import { CLIENT_PORTAL_BASE_PATH } from "@/constants/routes/portalRoutes";

// Client portal (`/client-portal/*`)
export const clientRoutes = {
  path: CLIENT_PORTAL_BASE_PATH,
  element: <PortalRoute portal="client" />,
  children: [
    { index: true, element: <Redirect to={CLIENT_HOME} /> },
    {
      element: lazyPage(() => import("@/components/layout/ClientLayout"), "ClientLayout"),
      children: [
        { path: "home", element: lazyPage(() => import("@/pages/client/ClientHomePage"), "ClientHomePage") },
        { path: "posts", element: lazyPage(() => import("@/pages/client/ClientPostsPage"), "ClientPostsPage") },
        { path: "plans", element: lazyPage(() => import("@/pages/client/ClientProductionPlansPage"), "ClientProductionPlansPage") },
        { path: "plans/:planId", element: lazyPage(() => import("@/pages/client/ClientProductionPlanDetailPage"), "ClientProductionPlanDetailPage") },
        { path: "shoots", element: lazyPage(() => import("@/pages/client/ClientShootsPage"), "ClientShootsPage") },
        { path: "projects", element: lazyPage(() => import("@/pages/client/ClientProjectsPage"), "ClientProjectsPage") },
        { path: "projects/:projectId", element: lazyPage(() => import("@/pages/client/ClientSocialMediaProjectDetailPage"), "ClientSocialMediaProjectDetailPage") },
        { path: "projects/development/:projectId", element: lazyPage(() => import("@/pages/client/ClientDevProjectDetailPage"), "ClientDevProjectDetailPage") },
        { path: "projects/other/:projectId", element: lazyPage(() => import("@/pages/client/ClientOtherProjectDetailPage"), "ClientOtherProjectDetailPage") },
        { path: "tasks", element: lazyPage(() => import("@/pages/client/ClientTasksPage"), "ClientTasksPage") },
        { path: "tasks/:taskId", element: lazyPage(() => import("@/pages/client/ClientTaskDetailPage"), "ClientTaskDetailPage") },
        { path: "tasks/:taskId/subtasks/:subtaskId", element: lazyPage(() => import("@/pages/client/ClientSubtaskDetailPage"), "ClientSubtaskDetailPage") },
        {
          path: "results",
          element: lazyPage(() => import("@/pages/client/ClientResultsPages"), "ClientResultsPages"),
          children: [...socialMediaRoutes, { path: "ads", children: adsRoutes }],
        },
        { path: "notifications", element: lazyPage(() => import("@/pages/client/ClientNotificationsPage"), "ClientNotificationsPage") },
        { path: "account", element: lazyPage(() => import("@/pages/client/ClientAccountPage"), "ClientAccountPage") },
      ],
    },
  ],
};
