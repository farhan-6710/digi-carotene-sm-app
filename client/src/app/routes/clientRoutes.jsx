import { Navigate } from "react-router";

import { lazyRoutePage } from "@/app/lazyRoute";
import { adsRoutes, socialMediaRoutes } from "@/app/routes/growthRoutes";
import { ClientRoute } from "@/components/auth/ClientRoute";
import { CLIENT_HOME } from "@/constants/routes/authRoutes";
import { CLIENT_PORTAL_BASE_PATH } from "@/constants/routes/portalRoutes";

const ClientLayout = lazyRoutePage(() => import("@/components/layout/ClientLayout"), "ClientLayout");
const ClientHomePage = lazyRoutePage(() => import("@/pages/client/ClientHomePage"), "ClientHomePage");
const ClientPostsPage = lazyRoutePage(() => import("@/pages/client/ClientPostsPage"), "ClientPostsPage");
const ClientResultsOutlet = lazyRoutePage(() => import("@/pages/client/ClientResultsOutlet"), "ClientResultsOutlet");
const ClientAccountPage = lazyRoutePage(() => import("@/pages/client/ClientAccountPage"), "ClientAccountPage");
const ClientProjectsPage = lazyRoutePage(() => import("@/pages/client/ClientProjectsPage"), "ClientProjectsPage");
const ClientProjectDetailPage = lazyRoutePage(() => import("@/pages/client/ClientProjectDetailPage"), "ClientProjectDetailPage");
const ClientDevProjectDetailPage = lazyRoutePage(() => import("@/pages/client/ClientDevProjectDetailPage"), "ClientDevProjectDetailPage");
const ClientOtherProjectDetailPage = lazyRoutePage(() => import("@/pages/client/ClientOtherProjectDetailPage"), "ClientOtherProjectDetailPage");
const ClientProductionPlansPage = lazyRoutePage(() => import("@/pages/client/ClientProductionPlansPage"), "ClientProductionPlansPage");
const ClientProductionPlanDetailPage = lazyRoutePage(() => import("@/pages/client/ClientProductionPlanDetailPage"), "ClientProductionPlanDetailPage");
const ClientShootsPage = lazyRoutePage(() => import("@/pages/client/ClientShootsPage"), "ClientShootsPage");
const ClientTasksPage = lazyRoutePage(() => import("@/pages/client/ClientTasksPage"), "ClientTasksPage");
const ClientTaskDetailPage = lazyRoutePage(() => import("@/pages/client/ClientTaskDetailPage"), "ClientTaskDetailPage");
const ClientSubtaskDetailPage = lazyRoutePage(() => import("@/pages/client/ClientSubtaskDetailPage"), "ClientSubtaskDetailPage");

// Client portal (`/client-portal/*`).
export const clientRoutes = {
  path: CLIENT_PORTAL_BASE_PATH,
  element: <ClientRoute />,
  children: [
    { index: true, element: <Navigate to={CLIENT_HOME} replace /> },
    {
      element: <ClientLayout />,
      children: [
        { path: "home", element: <ClientHomePage /> },
        { path: "posts", element: <ClientPostsPage /> },
        { path: "plans", element: <ClientProductionPlansPage /> },
        { path: "plans/:planId", element: <ClientProductionPlanDetailPage /> },
        { path: "shoots", element: <ClientShootsPage /> },
        { path: "projects", element: <ClientProjectsPage /> },
        { path: "projects/:projectId", element: <ClientProjectDetailPage /> },
        { path: "projects/development/:projectId", element: <ClientDevProjectDetailPage /> },
        { path: "projects/other/:projectId", element: <ClientOtherProjectDetailPage /> },
        { path: "tasks", element: <ClientTasksPage /> },
        { path: "tasks/:taskId", element: <ClientTaskDetailPage /> },
        { path: "tasks/:taskId/subtasks/:subtaskId", element: <ClientSubtaskDetailPage /> },
        {
          path: "results",
          element: <ClientResultsOutlet />,
          children: [...socialMediaRoutes, { path: "ads", children: adsRoutes }],
        },
        { path: "account", element: <ClientAccountPage /> },
      ],
    },
  ],
};
