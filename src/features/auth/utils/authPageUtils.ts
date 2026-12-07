import {
  AUTH_FORM_TYPE_VALUES,
  type AuthFormType,
} from "@/features/auth/constants/auth";
import { isClientPath, isTeamPath } from "@/features/auth/constants/routes";
import type { AuthRedirectInput } from "@/features/auth/types/types";

export function isAuthFormType(value: string | null): value is AuthFormType {
  return (
    value !== null &&
    (AUTH_FORM_TYPE_VALUES as readonly string[]).includes(value)
  );
}

/** Send the user back to the page they asked for, only inside their own portal. */
export function resolveAuthRedirectPath({
  requestedPath,
  homePath,
  isTeam,
  isClient,
}: AuthRedirectInput): string {
  if (!requestedPath) return homePath;
  if (isTeam && isTeamPath(requestedPath)) return requestedPath;
  if (isClient && isClientPath(requestedPath)) return requestedPath;
  return homePath;
}
