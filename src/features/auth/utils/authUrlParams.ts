import {
  AUTH_FORM_TYPE_PARAM,
  AUTH_FORM_TYPES,
  type AuthFormType,
} from "@/features/auth/constants/auth";

export function buildAuthUrl(
  formType: AuthFormType = AUTH_FORM_TYPES.login,
): string {
  const params = new URLSearchParams();
  params.set(AUTH_FORM_TYPE_PARAM, formType);
  return `/auth?${params.toString()}`;
}

/** Logged-out deep link: `/auth?form-type=login&next=<path>` (BUG-1). */
export function buildLoginRedirect(pathname: string, search: string): string {
  const params = new URLSearchParams();
  params.set(AUTH_FORM_TYPE_PARAM, AUTH_FORM_TYPES.login);
  const next = `${pathname}${search}`;
  if (next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/auth")) {
    params.set("next", next);
  }
  return `/auth?${params.toString()}`;
}

/** Only same-site paths. Blocks open redirects. */
export function safeNextPath(value: string | null): string | null {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/auth")) {
    return null;
  }
  return value;
}
