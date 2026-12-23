import { AUTH_FORM_TYPES } from "@/constants/auth/auth";
import { BRAND } from "@/constants/shared/brand";

// The title and text above each form of `/auth`
export const AUTH_PAGE_COPY = {
  [AUTH_FORM_TYPES.login]: {
    title: "Sign in",
    text: "For our clients and our team.",
  },
  [AUTH_FORM_TYPES.signup]: {
    title: "Create your account",
    text: `Use the email address that ${BRAND.name} has from you. Then your portal opens by itself.`,
  },
  [AUTH_FORM_TYPES.forgotPassword]: {
    title: "Choose a new password",
    text: "Enter your email. We send you a link to choose a new password.",
  },
  [AUTH_FORM_TYPES.resetPassword]: {
    title: "Choose a new password",
    text: "You use it from now on to sign in.",
  },
};
