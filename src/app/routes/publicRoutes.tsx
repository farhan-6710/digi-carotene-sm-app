import type { RouteObject } from "react-router";

import { lazyRoutePage } from "@/app/lazyRoute";
import { UserRoute } from "@/features/auth/components/UserRoute";
import { RouteErrorPage } from "@/shared/pages/RouteErrorPage";

const PublicLayout = lazyRoutePage(() => import("@/shared/layouts/PublicLayout"), "PublicLayout");
const ShareLayout = lazyRoutePage(() => import("@/shared/layouts/ShareLayout"), "ShareLayout");
const HomePage = lazyRoutePage(() => import("@/features/public/pages/HomePage"), "HomePage");
const AboutPage = lazyRoutePage(() => import("@/features/public/pages/AboutPage"), "AboutPage");
const AuthPage = lazyRoutePage(() => import("@/features/auth/pages/AuthPage"), "AuthPage");
const OAuthCallbackPage = lazyRoutePage(() => import("@/features/auth/pages/OAuthCallbackPage"), "OAuthCallbackPage");
const UserPortalPage = lazyRoutePage(() => import("@/features/user-portal/pages/UserPortalPage"), "UserPortalPage");
const SharedProjectPage = lazyRoutePage(() => import("@/features/share/pages/SharedProjectPage"), "SharedProjectPage");
const SharedProductionPlanPage = lazyRoutePage(() => import("@/features/share/pages/SharedProductionPlanPage"), "SharedProductionPlanPage");

/** Public site, auth, share links and the pending-user page. */
export const publicRoutes: RouteObject[] = [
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
];
