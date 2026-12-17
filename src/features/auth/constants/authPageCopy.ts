import { AUTH_FORM_TYPES, type AuthFormType } from "@/features/auth/constants/auth";
import { BRAND } from "@/shared/constants/brand";

/** Card heading for each `/auth` view. */
export const AUTH_PAGE_COPY: Record<AuthFormType, { title: string; description: string }> = {
  [AUTH_FORM_TYPES.login]: {
    title: "Log in",
    description: `Sign in to the ${BRAND.name} team or client portal.`,
  },
  [AUTH_FORM_TYPES.signup]: {
    title: "Create account",
    description: "Create your account with email and password.",
  },
  [AUTH_FORM_TYPES.forgotPassword]: {
    title: "Reset password",
    description: "We’ll email you a link to choose a new password.",
  },
  [AUTH_FORM_TYPES.resetPassword]: {
    title: "Choose a new password",
    description: `Enter a new password for your ${BRAND.name} account.`,
  },
};

export const SIGNUP_CONFIRM_MESSAGE =
  "Check your email and open the link to finish creating your account.";
