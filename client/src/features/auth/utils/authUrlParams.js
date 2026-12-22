import { AUTH_FORM_TYPE_PARAM, AUTH_FORM_TYPES } from "@/features/auth/constants/auth";

export function buildAuthUrl(formType = AUTH_FORM_TYPES.login) {
  const params = new URLSearchParams();
  params.set(AUTH_FORM_TYPE_PARAM, formType);
  return `/auth?${params.toString()}`;
}

/** Logged-out deep link: `/auth?form-type=login&next=<path>` (BUG-1). */
export function buildLoginRedirect(pathname, search) {
  const params = new URLSearchParams();
  params.set(AUTH_FORM_TYPE_PARAM, AUTH_FORM_TYPES.login);
  const next = `${pathname}${search}`;
  if (next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/auth")) {
    params.set("next", next);
  }
  return `/auth?${params.toString()}`;
}

/** Only same-site paths. Blocks open redirects. */
export function safeNextPath(value) {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/auth")) {
    return null;
  }
  return value;
}
