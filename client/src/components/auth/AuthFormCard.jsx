import { Link } from "react-router";

import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";
import { LoginForm } from "@/components/auth/LoginForm";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { SignupForm } from "@/components/auth/SignupForm";
import { AUTH_FORM_TYPES } from "@/constants/auth/auth";
import { AUTH_PAGE_COPY } from "@/constants/auth/authPageCopy";
import { buildAuthUrl } from "@/utils/auth/authUrlParams";

// The card around the sign-in, sign-up and password forms
export function AuthFormCard({ view }) {
  const { title, description } = AUTH_PAGE_COPY[view];
  const isSignup = view === AUTH_FORM_TYPES.signup;
  const showSwitchLink = isSignup || view === AUTH_FORM_TYPES.login;

  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6">
      <div className="mb-6 text-center">
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>

      {view === AUTH_FORM_TYPES.resetPassword ? (
        <ResetPasswordForm />
      ) : view === AUTH_FORM_TYPES.forgotPassword ? (
        <ForgotPasswordForm />
      ) : isSignup ? (
        <SignupForm />
      ) : (
        <LoginForm />
      )}

      {showSwitchLink ? (
        <p className="mt-6 text-center text-sm text-muted-foreground">
          {isSignup ? "Already have an account?" : "Need an account?"}{" "}
          <Link
            to={buildAuthUrl(isSignup ? AUTH_FORM_TYPES.login : AUTH_FORM_TYPES.signup)}
            className="font-semibold text-primary hover:underline"
          >
            {isSignup ? "Log in" : "Sign up"}
          </Link>
        </p>
      ) : null}
    </div>
  );
}
