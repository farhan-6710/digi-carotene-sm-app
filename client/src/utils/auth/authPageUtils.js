import { AUTH_FORM_TYPE_VALUES } from "@/constants/auth/auth";
import { CREATE_ORGANISATION_PATH, isClientPath, isTeamPath } from "@/constants/routes/authRoutes";

export function isAuthFormType(value) {
  return (
    value !== null &&
    AUTH_FORM_TYPE_VALUES.includes(value)
  );
}

// Send the user back to the page they asked for, only inside their own portal. Who has no portal yet may create an
// organisation
export function resolveAuthRedirectPath({
  requestedPath,
  homePath,
  isTeam,
  isClient,
}) {
  if (!requestedPath) return homePath;
  if (isTeam && isTeamPath(requestedPath)) return requestedPath;
  if (isClient && isClientPath(requestedPath)) return requestedPath;
  if (!isTeam && !isClient && requestedPath === CREATE_ORGANISATION_PATH) return requestedPath;
  return homePath;
}
