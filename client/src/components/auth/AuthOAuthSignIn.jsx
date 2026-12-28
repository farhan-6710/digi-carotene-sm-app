import { useMutation } from "@tanstack/react-query";
import { useSearchParams } from "react-router";

import { GoogleIcon } from "@/components/auth/GoogleIcon";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { AUTH_FORM_TYPES } from "@/constants/auth/auth";
import { buildAuthUrl } from "@/utils/auth/authUrlParams";
import { openGooglePopup, signInWithGoogle } from "@/utils/auth/signInWithGoogle";

// The Google button under the sign-in and sign-up forms
export function AuthOAuthSignIn({
  disabled = false,
  isSignup = false,
  onError,
  onBeforeSignIn,
}) {
  const [searchParams] = useSearchParams();
  const authUrl = buildAuthUrl(isSignup ? AUTH_FORM_TYPES.signup : AUTH_FORM_TYPES.login, searchParams.get("next"));

  // Sign in with Google in the popup. AuthPage then opens the right portal
  const googleMutation = useMutation({
    mutationFn: (popup) => signInWithGoogle(popup, authUrl),
    onSuccess: ({ ok, cancelled, message }) => {
      if (!ok && !cancelled) onError(message ?? "Signing in with Google did not work. Try again.");
    },
  });

  const onGoogleClick = () => {
    onBeforeSignIn();
    const popup = openGooglePopup();
    if (popup) googleMutation.mutate(popup);
    else onError( "Your browser blocked the Google window. Allow popups for this site and try again.");
  };

  const isBusy = disabled || googleMutation.isPending;

  return (
    <>
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        or
        <span className="h-px flex-1 bg-border" />
      </div>

      <Button
        type="button"
        variant="outline"
        className="w-full"
        onClick={onGoogleClick}
        disabled={isBusy}
      >
        {googleMutation.isPending ? <LoadingSpinner size="sm" /> : <GoogleIcon />}
        {googleMutation.isPending ? "Waiting for Google…" : "Continue with Google"}
      </Button>
    </>
  );
}
