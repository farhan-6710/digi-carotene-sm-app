import { OAUTH_CALLBACK_MESSAGE_TYPE } from "@/features/auth/constants/oauthRoutes";
import { fetchSessionCheck, onSignedIn } from "@/services/auth/authSessionService";

const POPUP_NAME = "digi-carotene-oauth";
const POPUP_FEATURES =
  "popup=yes,width=500,height=700,left=100,top=80,scrollbars=yes,resizable=yes";

export function openOAuthPopup(oauthUrl) {
  return new Promise((resolve) => {
    const popup = window.open(oauthUrl, POPUP_NAME, POPUP_FEATURES);

    if (!popup) {
      resolve({ ok: false, error: null, popupBlocked: true });
      return;
    }

    let settled = false;

    const finish = (result) => {
      if (settled) {
        return;
      }
      settled = true;
      window.removeEventListener("message", onMessage);
      window.clearInterval(closedPoll);
      unsubscribe();
      if (!popup.closed) {
        popup.close();
      }
      resolve(result);
    };

    const onMessage = (event) => {
      if (event.origin !== window.location.origin) {
        return;
      }
      if (event.data?.type !== OAUTH_CALLBACK_MESSAGE_TYPE) {
        return;
      }

      if (event.data.success) {
        finish({ ok: true });
        return;
      }

      finish({
        ok: false,
        error: event.data.error
          ? ({ message: event.data.error, name: "OAuthError", status: 400 })
          : null,
      });
    };

    const closedPoll = window.setInterval(() => {
      if (!popup.closed) {
        return;
      }

      void fetchSessionCheck().then(({ hasSession }) => {
        if (hasSession) {
          finish({ ok: true });
        } else {
          finish({ ok: false, error: null, cancelled: true });
        }
      });
    }, 400);

    const unsubscribe = onSignedIn(() => finish({ ok: true }));

    window.addEventListener("message", onMessage);
  });
}
