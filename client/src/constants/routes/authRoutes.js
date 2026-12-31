import { CLIENT_PORTAL_BASE_PATH, TEAM_PORTAL_BASE_PATH } from "@/constants/routes/portalRoutes";

export const DASHBOARD_PATH = `${TEAM_PORTAL_BASE_PATH}/dashboard`;
export const CLIENT_HOME = `${CLIENT_PORTAL_BASE_PATH}/home`;
export const USER_HOME = "/user-portal";
export const CREATE_ORGANISATION_PATH = "/create-organisation";
export const AUTH_PATH = "/auth";

// The popup in which someone signs in with Google comes back here, and tells the window behind it with this message
export const OAUTH_CALLBACK_PATH = "/auth/oauth-callback";
export const OAUTH_CALLBACK_MESSAGE_TYPE = "digi-carotene-oauth-callback";

// Signing in with Google from the desktop app comes back to this page of the website. It opens the app with this link
export const DESKTOP_OAUTH_BRIDGE_PATH = "/auth/desktop-oauth-bridge";
export const DESKTOP_SIGN_IN_LINK = "digicarotene://auth/callback";

export function isTeamPath(pathname) {
  return pathname.startsWith(TEAM_PORTAL_BASE_PATH);
}

export function isClientPath(pathname) {
  return pathname.startsWith(CLIENT_PORTAL_BASE_PATH);
}
