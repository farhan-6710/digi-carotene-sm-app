import { Navigate, type RouteObject } from "react-router";

import { lazyRoutePage } from "@/app/lazyRoute";
import { clientGrowthChildRoutes } from "@/app/routes/growthRoutes";
import { ClientRoute } from "@/features/auth/components/ClientRoute";
import { CLIENT_PORTAL_BASE_PATH } from "@/shared/constants/routes";

const ClientLayout = lazyRoutePage(() => import("@/shared/layouts/ClientLayout"), "ClientLayout");
const ClientDashboardPage = lazyRoutePage(() => import("@/features/client-portal/pages/ClientDashboardPage"), "ClientDashboardPage");
const ClientPostsPage = lazyRoutePage(() => import("@/features/client-portal/pages/ClientPostsPage"), "ClientPostsPage");
const ClientGrowthOutlet = lazyRoutePage(() => import("@/features/client-portal/pages/ClientGrowthOutlet"), "ClientGrowthOutlet");
const ClientAccountPage = lazyRoutePage(() => import("@/features/client-portal/pages/ClientAccountPage"), "ClientAccountPage");
const ClientProjectsPage = lazyRoutePage(() => import("@/features/client-portal/pages/ClientProjectsPage"), "ClientProjectsPage");
const ClientProjectDetailPage = lazyRoutePage(() => import("@/features/client-portal/pages/ClientProjectDetailPage"), "ClientProjectDetailPage");
const ClientDevProjectDetailPage = lazyRoutePage(() => import("@/features/client-portal/pages/ClientDevProjectDetailPage"), "ClientDevProjectDetailPage");
const ClientOtherProjectDetailPage = lazyRoutePage(() => import("@/features/client-portal/pages/ClientOtherProjectDetailPage"), "ClientOtherProjectDetailPage");
const ClientProductionPlannerPage = lazyRoutePage(() => import("@/features/client-portal/pages/ClientProductionPlannerPage"), "ClientProductionPlannerPage");
const ClientProductionPlanDetailPage = lazyRoutePage(() => import("@/features/client-portal/pages/ClientProductionPlanDetailPage"), "ClientProductionPlanDetailPage");
const ClientShootBookingsPage = lazyRoutePage(() => import("@/features/client-portal/pages/ClientShootBookingsPage"), "ClientShootBookingsPage");
const ClientTasksPage = lazyRoutePage(() => import("@/features/client-portal/pages/ClientTasksPage"), "ClientTasksPage");
const ClientTaskDetailPage = lazyRoutePage(() => import("@/features/client-portal/pages/ClientTaskDetailPage"), "ClientTaskDetailPage");
const ClientSubtaskDetailPage = lazyRoutePage(() => import("@/features/client-portal/pages/ClientSubtaskDetailPage"), "ClientSubtaskDetailPage");

/** Client portal (`/client-portal/*`). */
export const clientRoutes: RouteObject = {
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
