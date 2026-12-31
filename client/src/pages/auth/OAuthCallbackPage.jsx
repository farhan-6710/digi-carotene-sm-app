import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router";

import { FullPageSpinner } from "@/components/shared/FullPageSpinner";
import { OAUTH_CALLBACK_MESSAGE_TYPE } from "@/constants/routes/authRoutes";
import { getSession } from "@/lib/session";
import { buildAuthUrl } from "@/utils/auth/authUrlParams";
import { finishAuthLink } from "@/utils/auth/finishAuthLink";

const TIMEOUT_MS = 30_000;

// Reports to the window that opened this popup, then closes. False when there is no such window
function notifyOpener(success, error) {
  if (!window.opener || window.opener.closed) return false;

  window.opener.postMessage({ type: OAUTH_CALLBACK_MESSAGE_TYPE, success, error }, window.location.origin);
  window.close();
  return true;
}

// Google returns here after sign-in. AuthProvider trades the code in the address for a session;
// this page waits for that and reports back. Only shows a spinner
export function OAuthCallbackPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Only back to our own sign-in page, which then opens the right portal
  const next = searchParams.get("next");
  const nextPath = next?.startsWith("/auth?") ? next : buildAuthUrl();
  const oauthError = searchParams.get("error_description") ?? searchParams.get("error");

  useEffect(() => {
    let isDone = false;

    // Close the popup, or open the next page when there is no window to report to
    const finish = (success, error) => {
      if (isDone) return;
      isDone = true;
      window.clearTimeout(timeout);
      if (!notifyOpener(success, error)) navigate(nextPath, { replace: true });
    };

    const timeout = window.setTimeout(() => finish(false, "Sign-in timed out. Please try again."), TIMEOUT_MS);

    if (oauthError) {
      finish(false, oauthError);
    } else {
      void finishAuthLink().then(({ error }) => {
        if (error) finish(false, error.message);
        // No session: nobody was signed in. The window behind the popup then says that Google did not work
        else finish(getSession() !== null);
      });
    }

    return () => {
      isDone = true;
      window.clearTimeout(timeout);
    };
  }, [navigate, nextPath, oauthError]);

  return <FullPageSpinner />;
}
