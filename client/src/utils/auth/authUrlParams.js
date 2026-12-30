import { AUTH_FORM_TYPE_PARAM, AUTH_FORM_TYPES } from "@/constants/auth/auth";
import { AUTH_PATH } from "@/constants/routes/authRoutes";

// Whether the address names a form that exists
export const isAuthFormType = (value) => Object.values(AUTH_FORM_TYPES).includes(value);

// The address of a form of the sign-in page. next: the page to open after signing in
export function buildAuthUrl(formType = AUTH_FORM_TYPES.login, next = null) {
  const params = new URLSearchParams();
  params.set(AUTH_FORM_TYPE_PARAM, formType);
  if (next) params.set("next", next);
  return `${AUTH_PATH}?${params.toString()}`;
}

// Logged-out deep link: `/auth?form-type=login&next=<path>`.
export function buildLoginRedirect(pathname, search) {
  return buildAuthUrl(AUTH_FORM_TYPES.login, safeNextPath(`${pathname}${search}`));
}

// Only same-site paths. Blocks open redirects.
export function safeNextPath(value) {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/auth")) {
    return null;
  }
  return value;
}
