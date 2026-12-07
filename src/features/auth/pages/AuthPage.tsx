import { Link, Navigate, useLocation, useSearchParams } from "react-router";

import { AuthFormCard } from "@/features/auth/components/AuthFormCard";
import {
  AUTH_FORM_TYPE_PARAM,
  AUTH_FORM_TYPES,
  type AuthFormType,
} from "@/features/auth/constants/auth";
import { BRAND } from "@/shared/constants/brand";
import { useAuth } from "@/features/auth/hooks/useAuth";
import type { AuthLocationState } from "@/features/auth/types/types";
import { isAuthFormType, resolveAuthRedirectPath } from "@/features/auth/utils/authPageUtils";
import { buildAuthUrl, safeNextPath } from "@/features/auth/utils/authUrlParams";
import { CenteredLoading } from "@/shared/components/LoadingSpinner";

export function AuthPage() {
  const {
    user,
    loading,
    profile,
    homePath,
    isTeam,
    isClient,
    isPasswordRecovery,
  } = useAuth();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const rawFormType = searchParams.get(AUTH_FORM_TYPE_PARAM);
  const formType: AuthFormType = isAuthFormType(rawFormType)
    ? rawFormType
    : AUTH_FORM_TYPES.login;
  const nextParam = searchParams.get("next");

  if (!isAuthFormType(rawFormType)) {
    const canonicalPath = buildAuthUrl(formType);
    const target = nextParam
      ? `${canonicalPath}&next=${encodeURIComponent(nextParam)}`
      : canonicalPath;
    return <Navigate to={target} replace />;
  }

  // Keep the form on screen while the session is still resolving (BUG-6).
  // Only hold for a user we already know about, until their profile arrives.
  if (user && (loading || !profile) && !isPasswordRecovery) {
    return <CenteredLoading />;
  }

  const showResetPassword =
    isPasswordRecovery || formType === AUTH_FORM_TYPES.resetPassword;

  // Recovery session must stay on this page to set a new password.
  if (user && !showResetPassword) {
    const requestedPath =
      safeNextPath(nextParam) ??
      (location.state as AuthLocationState)?.from?.pathname;
    const redirectPath = resolveAuthRedirectPath({ requestedPath, homePath, isTeam, isClient });
    return <Navigate to={redirectPath} replace />;
  }

  // Reset link without an active recovery session — send them to forgot-password.
  if (
    formType === AUTH_FORM_TYPES.resetPassword &&
    !isPasswordRecovery &&
    !user
  ) {
    return <Navigate to={buildAuthUrl(AUTH_FORM_TYPES.forgotPassword)} replace />;
  }

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-10 sm:px-6 sm:py-12">
        <div className="mb-8 text-center">
          <Link
            to="/"
            className="text-2xl font-semibold tracking-wider text-muted-foreground uppercase transition hover:text-foreground sm:text-3xl"
          >
            {BRAND.name}
          </Link>
        </div>

        <AuthFormCard view={showResetPassword ? AUTH_FORM_TYPES.resetPassword : formType} />
      </div>
    </div>
  );
}
