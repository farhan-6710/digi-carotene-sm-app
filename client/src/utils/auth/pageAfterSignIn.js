import { CREATE_ORGANISATION_PATH, isClientPath, isTeamPath } from "@/constants/routes/authRoutes";

// The page that opens after signing in: the one that was asked for, only inside the person's own portal, else their
// home page. Who has no portal yet may create an organisation
export function getPageAfterSignIn({ requestedPath, homePath, isTeam, isClient }) {
  if (!requestedPath) return homePath;
  if (isTeam && isTeamPath(requestedPath)) return requestedPath;
  if (isClient && isClientPath(requestedPath)) return requestedPath;
  if (!isTeam && !isClient && requestedPath === CREATE_ORGANISATION_PATH) return requestedPath;
  return homePath;
}
