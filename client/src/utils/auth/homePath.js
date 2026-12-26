import { TEAM_SIDEBAR } from "@/constants/layout/teamSidebar";
import { ACCOUNT_PATH } from "@/constants/routes/accountRoutes";
import { CLIENT_HOME, USER_HOME } from "@/constants/routes/authRoutes";
import { hasClientPortalAccess, hasTeamPortalAccess } from "@/utils/auth/profile";
import { can } from "@/utils/shared/permissions";

// The page that someone starts on. For the team the first screen of the sidebar that their role opens, else their account
export function getHomePath(profile) {
  if (!profile) return USER_HOME;
  if (hasClientPortalAccess(profile)) return CLIENT_HOME;
  if (!hasTeamPortalAccess(profile)) return USER_HOME;

  const screens = TEAM_SIDEBAR.flatMap((group) => group.links).filter((link) => link.needs);
  return screens.find((link) => can(profile.access, link.needs))?.to ?? ACCOUNT_PATH;
}
