import { AUTH_FORM_TYPE_VALUES } from "@/constants/auth/auth";
import { isClientPath, isTeamPath } from "@/constants/routes/authRoutes";

export function isAuthFormType(value) {
  return (
    value !== null &&
    AUTH_FORM_TYPE_VALUES.includes(value)
  );
}

/** Send the user back to the page they asked for, only inside their own portal. */
export function resolveAuthRedirectPath({
  requestedPath,
  homePath,
  isTeam,
  isClient,
}) {
  if (!requestedPath) return homePath;
  if (isTeam && isTeamPath(requestedPath)) return requestedPath;
  if (isClient && isClientPath(requestedPath)) return requestedPath;
  return homePath;
}
