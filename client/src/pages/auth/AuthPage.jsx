import { Link, Navigate, useSearchParams } from "react-router";

import { AuthFormCard } from "@/components/auth/AuthFormCard";
import { AuthSwitchLink } from "@/components/auth/AuthSwitchLink";
import { ProfileLoadError } from "@/components/auth/ProfileLoadError";
import { FullPageSpinner } from "@/components/shared/FullPageSpinner";
import { LogoPage } from "@/components/site/LogoPage";
import { Button } from "@/components/ui/button";
import { AUTH_FORM_TYPE_PARAM, AUTH_FORM_TYPES } from "@/constants/auth/auth";
import { CREATE_ORGANISATION_PATH } from "@/constants/routes/authRoutes";
import { useAuth } from "@/hooks/auth/useAuth";
import { buildAuthUrl, isAuthFormType, safeNextPath } from "@/utils/auth/authUrlParams";
import { getPageAfterSignIn } from "@/utils/auth/pageAfterSignIn";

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
  const [searchParams] = useSearchParams();

  const formType = searchParams.get(AUTH_FORM_TYPE_PARAM);
  const nextParam = searchParams.get("next");

  // An address without a form opens the sign-in form
  if (!isAuthFormType(formType)) {
    return <Navigate to={buildAuthUrl(AUTH_FORM_TYPES.login, nextParam)} replace />;
  }

  // A link from an email is being opened: wait for what it was for
  if (isOpeningLink) {
    return <FullPageSpinner />;
  }

  if (hasProfileError && !isPasswordRecovery) {
    return <ProfileLoadError />;
  }

  // Keep the form on screen while nobody is signed in (BUG-6).
  // Only hold for a user we already know about, until their profile arrives.
  if (user && (loading || !profile) && !isPasswordRecovery) {
    return <FullPageSpinner />;
  }

  const showResetPassword = isPasswordRecovery || formType === AUTH_FORM_TYPES.resetPassword;

  // Recovery session must stay on this page to set a new password.
  if (user && !showResetPassword) {
    const page = getPageAfterSignIn({ requestedPath: safeNextPath(nextParam), homePath, isTeam, isClient });
    return <Navigate to={page} replace />;
  }

  // Reset link without an active recovery session — send them to forgot-password.
  if (formType === AUTH_FORM_TYPES.resetPassword && !isPasswordRecovery && !user) {
    return <Navigate to={buildAuthUrl(AUTH_FORM_TYPES.forgotPassword)} replace />;
  }

  return (
    <LogoPage>
      <AuthFormCard view={showResetPassword ? AUTH_FORM_TYPES.resetPassword : formType} />
      {nextParam === CREATE_ORGANISATION_PATH || showResetPassword ? null : (
        <AuthSwitchLink
          question="New agency?"
          label="Create your organisation"
          to={AUTH_FORM_TYPES.signup}
          next={CREATE_ORGANISATION_PATH}
        />
      )}
      <p className="text-center text-muted-foreground">
        Not a client yet?{" "}
        <Button asChild variant="link" size="inline">
          <Link to="/#contact">Get in touch</Link>
        </Button>
      </p>
    </LogoPage>
  );
}
