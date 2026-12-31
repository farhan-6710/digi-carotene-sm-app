import { getCurrent, onOpenUrl } from "@tauri-apps/plugin-deep-link";
import { openUrl } from "@tauri-apps/plugin-opener";

import { DESKTOP_OAUTH_BRIDGE_PATH } from "@/constants/routes/authRoutes";
import { clearCodeVerifier, getCodeVerifier, saveCodeVerifier, saveSession } from "@/lib/session";
import { exchangeCode, startGoogleLogin } from "@/services/auth/authService";
import { authErrorText } from "@/utils/auth/authErrorText";
import { readDesktopSignInLink } from "@/utils/auth/desktopSignInLink";
import { getSiteOrigin } from "@/utils/shared/platform";
import { showToast } from "@/utils/shared/showToast";

// Only the desktop app loads this file. Google does not allow signing in inside an app window, so it happens in the
// browser, and a digicarotene:// link brings the code back

// Opens Google's sign-in page in the browser
export async function openGoogleInBrowser() {
  try {
    const { url, code_verifier } = await startGoogleLogin({
      redirect_to: `${getSiteOrigin()}${DESKTOP_OAUTH_BRIDGE_PATH}`,
    });
    saveCodeVerifier(code_verifier);
    await openUrl(url);
    showToast("info", "Finish signing in with Google in your browser.");
    return { ok: true };
  } catch (error) {
    return { ok: false, message: error.message };
  }
}

// Trades the code in the link for a session. AuthPage then opens the right portal
async function finishSignIn(link) {
  const code = readDesktopSignInLink(link);
  const code_verifier = getCodeVerifier();
  if (!code || !code_verifier) return; // not a sign-in that this app started

  // Take the secret away at once: the same link can arrive twice
  clearCodeVerifier();
  try {
    saveSession(await exchangeCode({ code, code_verifier }));
  } catch (error) {
    showToast("error", authErrorText(error.message));
  }
}

// Hears the links while the app is open, and takes the one that opened it
export async function listenForSignInLinks() {
  const openLinks = (links) => links?.forEach((link) => void finishSignIn(link));
  await onOpenUrl(openLinks);
  openLinks(await getCurrent());
}
