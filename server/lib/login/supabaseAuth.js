import { createHash, randomBytes } from "node:crypto";

import { SUPABASE_KEY, SUPABASE_URL } from "../supabase";

const TIMEOUT_MS = 20_000;

// Supabase answers 403 for these, but for the client they mean "sign in again"
const ENDED_LOGIN = ["bad_jwt", "session_not_found", "user_not_found"];

// Only an ended login is a 401, because the client signs out on it. Supabase also uses 401 for other refusals
function toStatus(answer, problem) {
  if (ENDED_LOGIN.includes(problem?.error_code)) return 401;
  return answer.status === 401 ? 403 : answer.status;
}

// Calls Supabase's login service and returns its answer. `token` is the user's login token.
// Throws an error with Supabase's own message, which is written for people
export async function callAuth(path, { method = "POST", token, data } = {}) {
  const headers = { apikey: SUPABASE_KEY, "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const answer = await fetch(`${SUPABASE_URL}/auth/v1${path}`, {
    method,
    headers,
    body: data && JSON.stringify(data),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const result = await answer.json().catch(() => null);
  if (answer.ok) return result;

  const message = result?.msg ?? result?.message ?? result?.error_description;
  const error = new Error(message ?? `Supabase answered ${answer.status}`);
  error.status = toStatus(answer, result);
  error.publicMessage = message;
  throw error;
}

// The part of a Supabase user that the client needs
export function toUser(user) {
  return {
    id: user.id,
    email: user.email,
    created_at: user.created_at,
    user_metadata: user.user_metadata ?? {},
    app_metadata: { provider: user.app_metadata?.provider },
    identities: (user.identities ?? []).map(({ provider }) => ({ provider })),
    has_mfa: (user.factors ?? []).some((factor) => factor.status === "verified"),
  };
}

// What the client keeps while someone is signed in
export function toSession({ access_token, refresh_token, expires_in, user }) {
  return { access_token, refresh_token, expires_in, user: toUser(user) };
}

// Google returns with a code that only works together with this secret. The client keeps the secret,
// so a stolen code is useless in another browser
export function createCodeSecret() {
  const code_verifier = randomBytes(32).toString("base64url");
  const code_challenge = createHash("sha256").update(code_verifier).digest("base64url");
  return { code_verifier, challenge: { code_challenge, code_challenge_method: "s256" } };
}
