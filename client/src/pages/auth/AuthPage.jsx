import { Link, Navigate, useLocation, useSearchParams } from "react-router";

import { AuthFormCard } from "@/components/auth/AuthFormCard";
import { ProfileLoadError } from "@/components/auth/ProfileLoadError";
import { AUTH_FORM_TYPE_PARAM, AUTH_FORM_TYPES } from "@/constants/auth/auth";
import { BRAND } from "@/constants/shared/brand";
import { useAuth } from "@/hooks/auth/useAuth";
import { isAuthFormType, resolveAuthRedirectPath } from "@/utils/auth/authPageUtils";
import { buildAuthUrl, safeNextPath } from "@/utils/auth/authUrlParams";
import { CenteredLoading } from "@/components/shared/CenteredLoading";

// Sign in, sign up and new password, in one page
export function AuthPage() {
  const {
    user,
    loading,
    profile,
    homePath,
    isTeam,
    isClient,
    isPasswordRecovery,
    isOpeningLink,
    hasProfileError,
  } = useAuth();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const rawFormType = searchParams.get(AUTH_FORM_TYPE_PARAM);
  const formType = isAuthFormType(rawFormType)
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

  // A link from an email is being opened: wait for what it was for
  if (isOpeningLink) {
    return <CenteredLoading />;
  }

  if (hasProfileError && !isPasswordRecovery) {
    return <ProfileLoadError />;
  }

  // Keep the form on screen while nobody is signed in (BUG-6).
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
      location.state?.from?.pathname;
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
