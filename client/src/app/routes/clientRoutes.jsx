import { Navigate } from "react-router";

import { lazyRoutePage } from "@/app/lazyRoute";
import { clientGrowthChildRoutes } from "@/app/routes/growthRoutes";
import { ClientRoute } from "@/components/auth/ClientRoute";
import { CLIENT_PORTAL_BASE_PATH } from "@/constants/routes/portalRoutes";

const ClientLayout = lazyRoutePage(() => import("@/components/layout/ClientLayout"), "ClientLayout");
const ClientDashboardPage = lazyRoutePage(() => import("@/pages/client/ClientDashboardPage"), "ClientDashboardPage");
const ClientPostsPage = lazyRoutePage(() => import("@/pages/client/ClientPostsPage"), "ClientPostsPage");
const ClientGrowthOutlet = lazyRoutePage(() => import("@/pages/client/ClientGrowthOutlet"), "ClientGrowthOutlet");
const ClientAccountPage = lazyRoutePage(() => import("@/pages/client/ClientAccountPage"), "ClientAccountPage");
const ClientProjectsPage = lazyRoutePage(() => import("@/pages/client/ClientProjectsPage"), "ClientProjectsPage");
const ClientProjectDetailPage = lazyRoutePage(() => import("@/pages/client/ClientProjectDetailPage"), "ClientProjectDetailPage");
const ClientDevProjectDetailPage = lazyRoutePage(() => import("@/pages/client/ClientDevProjectDetailPage"), "ClientDevProjectDetailPage");
const ClientOtherProjectDetailPage = lazyRoutePage(() => import("@/pages/client/ClientOtherProjectDetailPage"), "ClientOtherProjectDetailPage");
const ClientProductionPlannerPage = lazyRoutePage(() => import("@/pages/client/ClientProductionPlannerPage"), "ClientProductionPlannerPage");
const ClientProductionPlanDetailPage = lazyRoutePage(() => import("@/pages/client/ClientProductionPlanDetailPage"), "ClientProductionPlanDetailPage");
const ClientShootBookingsPage = lazyRoutePage(() => import("@/pages/client/ClientShootBookingsPage"), "ClientShootBookingsPage");
const ClientTasksPage = lazyRoutePage(() => import("@/pages/client/ClientTasksPage"), "ClientTasksPage");
const ClientTaskDetailPage = lazyRoutePage(() => import("@/pages/client/ClientTaskDetailPage"), "ClientTaskDetailPage");
const ClientSubtaskDetailPage = lazyRoutePage(() => import("@/pages/client/ClientSubtaskDetailPage"), "ClientSubtaskDetailPage");

/** Client portal (`/client-portal/*`). */
export const clientRoutes = {
  path: CLIENT_PORTAL_BASE_PATH,
  element: <ClientRoute />,
  children: [
    { index: true, element: <Navigate to="dashboard" replace /> },
    {
      element: <ClientLayout />,
      children: [
        { path: "dashboard", element: <ClientDashboardPage /> },
        { path: "projects", element: <ClientProjectsPage /> },
        { path: "projects/:projectId", element: <ClientProjectDetailPage /> },
        { path: "dev-projects/:projectId", element: <ClientDevProjectDetailPage /> },
        { path: "other-projects/:projectId", element: <ClientOtherProjectDetailPage /> },
        { path: "posts", element: <ClientPostsPage /> },
        { path: "tasks-management", element: <ClientTasksPage /> },
        { path: "tasks-management/:taskId/subtasks/:subtaskId", element: <ClientSubtaskDetailPage /> },
        { path: "tasks-management/:taskId", element: <ClientTaskDetailPage /> },
        { path: "production-planner", element: <ClientProductionPlannerPage /> },
        { path: "production-planner/:planId", element: <ClientProductionPlanDetailPage /> },
        { path: "shoot-bookings", element: <ClientShootBookingsPage /> },
        { path: "growth-and-analytics", element: <ClientGrowthOutlet />, children: clientGrowthChildRoutes },
        { path: "account", element: <ClientAccountPage /> },
      ],
    },
  ],
};
