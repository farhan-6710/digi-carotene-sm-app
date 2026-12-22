import { OAUTH_CALLBACK_MESSAGE_TYPE, OAUTH_CALLBACK_PATH } from "@/constants/routes/oauthRoutes";
import { getSession, onSessionChange, saveCodeVerifier } from "@/lib/session";
import { startGoogleLogin } from "@/services/auth/authService";
import { buildAuthUrl } from "@/utils/auth/authUrlParams";

const POPUP_NAME = "digi-carotene-oauth";
const POPUP_FEATURES = "popup=yes,width=500,height=700,left=100,top=80,scrollbars=yes,resizable=yes";
const CLOSED_CHECK_MS = 400;

// Opens an empty popup. Call it inside the click: browsers block popups that open later.
// Null when the browser blocked it
export const openGooglePopup = () => window.open("", POPUP_NAME, POPUP_FEATURES);

// Waits until the popup reports back, signs in or is closed. The popup itself saves the session
function waitForPopup(popup) {
  return new Promise((resolve) => {
    const finish = (result) => {
      window.removeEventListener("message", onMessage);
      window.clearInterval(closedCheck);
      stopSessionCheck();
      popup.close();
      resolve(result);
    };

    const onMessage = (event) => {
      if (event.origin !== window.location.origin || event.data?.type !== OAUTH_CALLBACK_MESSAGE_TYPE) return;
      finish(event.data.success ? { ok: true } : { ok: false, message: event.data.error });
    };

    const closedCheck = window.setInterval(() => {
      if (popup.closed) finish(getSession() ? { ok: true } : { ok: false, cancelled: true });
    }, CLOSED_CHECK_MS);

    const stopSessionCheck = onSessionChange(() => {
      if (getSession()) finish({ ok: true });
    });

    window.addEventListener("message", onMessage);
  });
}

// Shows Google's sign-in page in the popup. Google returns to the callback page, then to `formType`
export async function signInWithGoogle(popup, formType) {
  try {
    const next = new URLSearchParams({ next: buildAuthUrl(formType) });
    const { url, code_verifier } = await startGoogleLogin({
      redirect_to: `${window.location.origin}${OAUTH_CALLBACK_PATH}?${next}`,
    });
    saveCodeVerifier(code_verifier);
    popup.location.href = url;
    return await waitForPopup(popup);
  } catch (error) {
    popup.close();
    return { ok: false, message: error.message };
  }
}
