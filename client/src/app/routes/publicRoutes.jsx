import { lazyRoutePage } from "@/app/lazyRoute";
import { UserRoute } from "@/components/auth/UserRoute";
import { RouteErrorPage } from "@/pages/RouteErrorPage";

const PublicLayout = lazyRoutePage(() => import("@/components/site/PublicLayout"), "PublicLayout");
const ShareLayout = lazyRoutePage(() => import("@/components/share/ShareLayout"), "ShareLayout");
const HomePage = lazyRoutePage(() => import("@/pages/site/HomePage"), "HomePage");
const AboutPage = lazyRoutePage(() => import("@/pages/site/AboutPage"), "AboutPage");
const AuthPage = lazyRoutePage(() => import("@/pages/auth/AuthPage"), "AuthPage");
const OAuthCallbackPage = lazyRoutePage(() => import("@/pages/auth/OAuthCallbackPage"), "OAuthCallbackPage");
const UserPortalPage = lazyRoutePage(() => import("@/pages/user/UserPortalPage"), "UserPortalPage");
const SharedProjectPage = lazyRoutePage(() => import("@/pages/share/SharedProjectPage"), "SharedProjectPage");
const SharedProductionPlanPage = lazyRoutePage(() => import("@/pages/share/SharedProductionPlanPage"), "SharedProductionPlanPage");

/** Public site, auth, share links and the pending-user page. */
export const publicRoutes = [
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
