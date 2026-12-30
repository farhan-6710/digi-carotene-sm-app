import { lazyPage } from "@/app/lazyPage";
import { UserRoute } from "@/components/auth/UserRoute";
import { AUTH_PATH, CREATE_ORGANISATION_PATH, USER_HOME } from "@/constants/routes/authRoutes";
import { OAUTH_CALLBACK_PATH } from "@/constants/routes/oauthRoutes";
import { RouteErrorPage } from "@/pages/RouteErrorPage";

// Public site, auth, share links and the pages of people without a portal
export const publicRoutes = [
  {
    path: "/",
    element: lazyPage(() => import("@/components/site/PublicLayout"), "PublicLayout"),
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: lazyPage(() => import("@/pages/site/HomePage"), "HomePage") },
      { path: "about", element: lazyPage(() => import("@/pages/site/AboutPage"), "AboutPage") },
    ],
  },
  { path: AUTH_PATH, element: lazyPage(() => import("@/pages/auth/AuthPage"), "AuthPage") },
  { path: OAUTH_CALLBACK_PATH, element: lazyPage(() => import("@/pages/auth/OAuthCallbackPage"), "OAuthCallbackPage") },
  {
    path: "/share",
    errorElement: <RouteErrorPage />,
    children: [
      { path: "project/:token", element: lazyPage(() => import("@/pages/share/SharedProjectPage"), "SharedProjectPage") },
      { path: "plan/:token", element: lazyPage(() => import("@/pages/share/SharedProductionPlanPage"), "SharedProductionPlanPage") },
    ],
  },
  {
    element: <UserRoute />,
    children: [
      { path: USER_HOME, element: lazyPage(() => import("@/pages/user/UserPortalPage"), "UserPortalPage") },
      { path: CREATE_ORGANISATION_PATH, element: lazyPage(() => import("@/pages/user/CreateOrganisationPage"), "CreateOrganisationPage") },
    ],
  },
];
