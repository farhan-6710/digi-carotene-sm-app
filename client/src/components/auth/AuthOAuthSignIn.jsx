import { useMutation } from "@tanstack/react-query";

import { authFormStyles } from "@/constants/auth/authFormStyles";
import { FacebookIcon } from "@/components/auth/FacebookIcon";
import { GoogleIcon } from "@/components/auth/GoogleIcon";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { AUTH_FORM_TYPES } from "@/constants/auth/auth";
import { openGooglePopup, signInWithGoogle } from "@/utils/auth/signInWithGoogle";
import { showToast } from "@/utils/shared/showToast";

// The Google and Facebook buttons under the sign-in and sign-up forms
export function AuthOAuthSignIn({
  disabled = false,
  isSignup = false,
  onError,
  onBeforeSignIn,
}) {
  // Sign in with Google in the popup. AuthPage then opens the right portal
  const googleMutation = useMutation({
    mutationFn: (popup) => signInWithGoogle(popup, isSignup ? AUTH_FORM_TYPES.signup : AUTH_FORM_TYPES.login),
    onSuccess: ({ ok, cancelled, message }) => {
      if (!ok && !cancelled) onError(message ?? "Google sign-in failed.");
    },
  });

  const onGoogleClick = () => {
    onBeforeSignIn();
    const popup = openGooglePopup();
    if (popup) googleMutation.mutate(popup);
    else showToast("error", "Popup blocked. Allow popups for this site and try again.");
  };

  // Facebook is a placeholder: portal Facebook sign-in is on hold (docs/SECURITY.md)
  const onFacebookClick = () =>
    showToast("info", "Facebook sign-in is coming soon. Use Google or email for now.");

  const isBusy = disabled || googleMutation.isPending;

  return (
    <>
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-border/80" />
        </div>
        <div className="relative flex justify-center">
          <span className={authFormStyles.divider}>Or continue with</span>
        </div>
      </div>

      <div className="space-y-2">
        <Button
          type="button"
          variant="outline"
          className={authFormStyles.oauthButton}
          onClick={onGoogleClick}
          disabled={isBusy}
        >
          {googleMutation.isPending ? <LoadingSpinner size="sm" /> : <GoogleIcon />}
          {googleMutation.isPending ? "Signing in..." : "Continue with Google"}
        </Button>
        <Button
          type="button"
          variant="outline"
          className={authFormStyles.oauthButton}
          onClick={onFacebookClick}
          disabled={isBusy}
        >
          <FacebookIcon />
          Continue with Facebook
        </Button>
      </div>
    </>
  );
}
