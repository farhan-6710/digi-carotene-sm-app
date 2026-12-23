import {
  hasClientPortalAccess,
  hasTeamPortalAccess,
} from "@/utils/auth/profile";
import {
  CLIENT_PORTAL_BASE_PATH,
  TEAM_PORTAL_BASE_PATH,
} from "@/constants/routes/portalRoutes";

export const DASHBOARD_PATH = `${TEAM_PORTAL_BASE_PATH}/dashboard`;
export const CLIENT_HOME = `${CLIENT_PORTAL_BASE_PATH}/home`;
export const USER_HOME = "/user-portal";
export const AUTH_PATH = "/auth";

export function getHomePathForProfile(profile) {
  if (!profile) {
    return USER_HOME;
  }

  if (hasTeamPortalAccess(profile)) {
    return DASHBOARD_PATH;
  }

  if (hasClientPortalAccess(profile)) {
    return CLIENT_HOME;
  }

  return USER_HOME;
}

export function isTeamPath(pathname) {
  return pathname.startsWith(TEAM_PORTAL_BASE_PATH);
}

export function isClientPath(pathname) {
  return pathname.startsWith(CLIENT_PORTAL_BASE_PATH);
}
