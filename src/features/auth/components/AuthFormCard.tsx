import { Link } from "react-router";

import { ForgotPasswordForm } from "@/features/auth/components/ForgotPasswordForm";
import { LoginForm } from "@/features/auth/components/LoginForm";
import { ResetPasswordForm } from "@/features/auth/components/ResetPasswordForm";
import { SignupForm } from "@/features/auth/components/SignupForm";
import { AUTH_FORM_TYPES } from "@/features/auth/constants/auth";
import { AUTH_PAGE_COPY } from "@/features/auth/constants/authPageCopy";
import type { AuthFormCardProps } from "@/features/auth/types/components";
import { buildAuthUrl } from "@/features/auth/utils/authUrlParams";

export function AuthFormCard({ view }: AuthFormCardProps) {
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
