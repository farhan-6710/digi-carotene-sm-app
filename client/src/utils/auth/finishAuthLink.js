import { EXPIRED_LINK_TEXT } from "@/constants/auth/authErrors";
import { DESKTOP_OAUTH_BRIDGE_PATH } from "@/constants/routes/authRoutes";
import { clearCodeVerifier, getCodeVerifier, saveSession } from "@/lib/session";
import { exchangeCode, refreshSession } from "@/services/auth/authService";

// What the app was opened with: tokens after the "#" (links in our emails) or a code (Google)
function readAuthLink() {
  const url = new URL(window.location.href);
  const hash = new URLSearchParams(url.hash.slice(1));
  // The code on the bridge page is for the desktop app, not for this browser
  const code = url.pathname === DESKTOP_OAUTH_BRIDGE_PATH ? null : url.searchParams.get("code");

  return {
    refreshToken: hash.get("access_token") && hash.get("refresh_token"),
    isRecovery: hash.get("type") === "recovery",
    isExpired: hash.get("error_code") === "otp_expired",
    code: getCodeVerifier() && code, // the code is of no use in a browser that did not start the sign-in
  };
}

// True when the app was opened with a link from an email or by Google
export function hasAuthLink() {
  const { refreshToken, code, isExpired } = readAuthLink();
  return Boolean(refreshToken || code || isExpired);
}

async function openAuthLink() {
  const { refreshToken, isRecovery, code, isExpired } = readAuthLink();
  if (!refreshToken && !code && !isExpired) return { isRecovery: false, error: null };

  // Take the tokens, the code or the error out of the address at once
  const linkAddress = window.location.href;
  const url = new URL(linkAddress);
  if (code) url.searchParams.delete("code");
  else url.hash = "";
  window.history.replaceState(window.history.state, "", url);

  // An expired link holds only an error, and signs nobody in
  if (isExpired) return { isRecovery: false, error: new Error(EXPIRED_LINK_TEXT) };

  try {
    const session = code
      ? await exchangeCode({ code, code_verifier: getCodeVerifier() })
      : await refreshSession({ refresh_token: refreshToken });
    if (code) clearCodeVerifier();
    saveSession(session);
    return { isRecovery: !code && isRecovery, error: null };
  } catch (error) {
    console.error("The sign-in link did not work:", error);
    // Not refused, but no connection or a busy server: put the link back, so a reload can still use it
    const isRefused = error.status >= 400 && error.status < 500 && error.status !== 429;
    if (!isRefused) window.history.replaceState(window.history.state, "", linkAddress);
    return { isRecovery: false, error };
  }
}

let finished = null;

// A link works once, so everyone who asks waits for the same answer
export function finishAuthLink() {
  finished ??= openAuthLink();
  return finished;
}
