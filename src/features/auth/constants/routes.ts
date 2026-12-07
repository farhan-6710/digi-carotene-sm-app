import type { Profile } from "@/features/auth/types/profile";
import {
  hasClientPortalAccess,
  hasTeamPortalAccess,
} from "@/features/auth/types/profile";
import {
  CLIENT_PORTAL_BASE_PATH,
  TEAM_PORTAL_BASE_PATH,
} from "@/shared/constants/routes";

export const TEAM_HOME = `${TEAM_PORTAL_BASE_PATH}/dashboard`;
export const CLIENT_HOME = `${CLIENT_PORTAL_BASE_PATH}/dashboard`;
export const USER_HOME = "/user-portal";

export function getHomePathForProfile(profile: Profile | null): string {
  if (!profile) {
    return USER_HOME;
  }

  if (hasTeamPortalAccess(profile)) {
    return TEAM_HOME;
  }

  if (hasClientPortalAccess(profile)) {
    return CLIENT_HOME;
  }

  return USER_HOME;
}

export function isTeamPath(pathname: string): boolean {
  return pathname.startsWith(TEAM_PORTAL_BASE_PATH);
}

export function isClientPath(pathname: string): boolean {
  return pathname.startsWith(CLIENT_PORTAL_BASE_PATH);
}

export function isUserPath(pathname: string): boolean {
  return pathname.startsWith("/user-portal");
}
