import axios from "axios";

import { API_URL } from "@/constants/API";
import { clearSession, getSession, saveSession } from "@/lib/session";
import { refreshSession } from "@/services/auth/authService";

// Early enough for a Refetch that runs for minutes: the server saves its numbers with the login it was sent
const RENEW_EARLY_MS = 15 * 60_000;
const NO_CONNECTION = "Could not reach the server. Check your connection and try again.";

// The renewal that is running now, so requests at the same moment share it
let renewing = null;

const isRunningOut = (session) => session.expires_at - RENEW_EARLY_MS < Date.now();

// The only place that renews a login. A renewal works once, so one tab at a time does it
async function renewSession() {
  await navigator.locks.request("digi-carotene-renew-session", async () => {
    // Another tab may have renewed it, or signed out, while this one waited
    const session = getSession();
    if (!session || !isRunningOut(session)) return;

    const isStillSignedIn = () => getSession()?.refresh_token === session.refresh_token;
    try {
      const renewed = await refreshSession({ refresh_token: session.refresh_token });
      if (isStillSignedIn()) saveSession(renewed);
    } catch (error) {
      // Refused: this login is over. Anything else, such as no connection, keeps it
      if (error.status !== 400 && error.status !== 401) throw error;
      if (isStillSignedIn()) clearSession();
    }
  });
}

// The login token, renewed first when it is about to run out. Null when nobody is signed in
export async function freshToken() {
  const session = getSession();
  if (session && isRunningOut(session)) {
    renewing ??= renewSession().finally(() => {
      renewing = null;
    });
    await renewing;
  }
  return getSession()?.access_token ?? null;
}

// Renewing the login, opening a share link and the public form go without a login, so an old one can't stop them
const WITHOUT_LOGIN = [
  API_URL.REFRESH_SESSION,
  API_URL.GET_SHARED_PROJECT,
  API_URL.GET_SHARED_PLAN,
  API_URL.GET_INTAKE_FORM,
  API_URL.SEND_INTAKE_FORM,
];

// Every other request carries the login token
axios.interceptors.request.use(async (config) => {
  if (WITHOUT_LOGIN.some(({ url }) => config.url.startsWith(url))) return config;

  const token = await freshToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// A failed request throws an error with the server's own message, ready to show.
// The axios error itself holds the password or tokens that were sent, so it goes no further
axios.interceptors.response.use(undefined, (axiosError) => {
  // Already our own error: renewing the login failed before the request was sent
  if (!axios.isAxiosError(axiosError)) throw axiosError;

  const { response, config } = axiosError;

  // The server no longer accepts this login
  const sentToken = config?.headers.Authorization;
  if (response?.status === 401 && sentToken === `Bearer ${getSession()?.access_token}`) clearSession();

  const error = new Error(response?.data?.error ?? NO_CONNECTION);
  error.status = response?.status;
  error.code = response?.data?.code; // only when the app must tell this failure apart
  throw error;
});
