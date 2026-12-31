import { lazyPage } from "@/app/lazyPage";
import { PortalRoute } from "@/components/auth/PortalRoute";
import {
  AUTH_PATH,
  CREATE_ORGANISATION_PATH,
  DESKTOP_OAUTH_BRIDGE_PATH,
  OAUTH_CALLBACK_PATH,
  USER_HOME,
} from "@/constants/routes/authRoutes";
import { INTAKE_FORM_PATH } from "@/constants/routes/shareRoutes";
import { RouteErrorPage } from "@/pages/RouteErrorPage";

// Public site, auth, share links, public forms and the pages of people without a portal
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
  { path: DESKTOP_OAUTH_BRIDGE_PATH, element: lazyPage(() => import("@/pages/auth/DesktopOAuthBridgePage"), "DesktopOAuthBridgePage") },
  {
    path: "/share",
    errorElement: <RouteErrorPage />,
    children: [
      { path: "project/:token", element: lazyPage(() => import("@/pages/share/SharedProjectPage"), "SharedProjectPage") },
      { path: "plan/:token", element: lazyPage(() => import("@/pages/share/SharedProductionPlanPage"), "SharedProductionPlanPage") },
    ],
  },
  {
    path: `${INTAKE_FORM_PATH}/:token`,
    element: lazyPage(() => import("@/pages/share/IntakeFormPage"), "IntakeFormPage"),
    errorElement: <RouteErrorPage />,
  },
  {
    element: <PortalRoute portal="none" />,
    children: [
      { path: USER_HOME, element: lazyPage(() => import("@/pages/user/UserPortalPage"), "UserPortalPage") },
      { path: CREATE_ORGANISATION_PATH, element: lazyPage(() => import("@/pages/user/CreateOrganisationPage"), "CreateOrganisationPage") },
    ],
  },
];
