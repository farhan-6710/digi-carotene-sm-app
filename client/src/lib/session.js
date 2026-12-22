// The signed-in user and their login tokens, kept in this browser. Every tab shares the same copy
const SESSION_KEY = "digi-carotene.session";
const CODE_VERIFIER_KEY = "digi-carotene.google-code-verifier";

// Tells this tab. Other tabs hear about it through the browser's "storage" event
const SESSION_CHANGED = "digi-carotene-session-changed";

export function getSession() {
  return JSON.parse(localStorage.getItem(SESSION_KEY));
}

// Signs in. expires_at follows this device's clock, so a wrong clock does no harm
export function saveSession(session) {
  const expires_at = session.expires_at ?? Date.now() + session.expires_in * 1000;
  localStorage.setItem(SESSION_KEY, JSON.stringify({ ...session, expires_at }));
  window.dispatchEvent(new Event(SESSION_CHANGED));
}

// Keeps the login and replaces the user, such as after a new password
export function saveUser(user) {
  const session = getSession();
  if (session?.user.id === user.id) saveSession({ ...session, user });
}

// Signs out
export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
  window.dispatchEvent(new Event(SESSION_CHANGED));
}

// Calls back after every change, made in this tab or in another one. Returns a function that stops it
export function onSessionChange(callback) {
  const onStorage = (event) => {
    if (event.key === SESSION_KEY || event.key === null) callback(); // null: everything was cleared
  };
  window.addEventListener(SESSION_CHANGED, callback);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(SESSION_CHANGED, callback);
    window.removeEventListener("storage", onStorage);
  };
}

// The secret of the last Google sign-in. The code that Google sends back only works together with it
export const getCodeVerifier = () => localStorage.getItem(CODE_VERIFIER_KEY);
export const saveCodeVerifier = (codeVerifier) => localStorage.setItem(CODE_VERIFIER_KEY, codeVerifier);
export const clearCodeVerifier = () => localStorage.removeItem(CODE_VERIFIER_KEY);

// Supabase kept the login here before our own server did. The entry holds a login that still works
export const removeOldLogin = () => localStorage.removeItem("sb-zobqjcjljathvastszep-auth-token");
