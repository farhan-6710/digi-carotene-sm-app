import { isOwnAddress } from "../lib/clientOrigins";
import { cleanEmail } from "../lib/cleanText";
import { isFilled } from "../lib/isFilled";
import { SUPABASE_URL } from "../lib/supabase";
import { callAuth, createCodeSecret, toSession, toUser } from "../lib/login/supabaseAuth";

// Sign in with email and password. The email is cleaned as the limit of tries counts it
export async function login(req, res) {
  const { email, password } = req.body;
  if (!isFilled(email) || !password) return res.status(400).json({ error: "Email and password are required." });

  const answer = await callAuth("/token?grant_type=password", { data: { email: cleanEmail(email), password } });
  res.json(toSession(answer));
}

// Create an account. `session` is null until the person opens the link in the confirmation email.
// The link must also work on another device, so it gets no code challenge
export async function signup(req, res) {
  const { full_name, email, password, redirect_to } = req.body;
  if (!isFilled(full_name) || !isFilled(email) || !password) {
    return res.status(400).json({ error: "Name, email and password are required." });
  }
  if (!isOwnAddress(redirect_to)) return res.status(400).json({ error: "This return address is not allowed." });

  const answer = await callAuth(`/signup?${new URLSearchParams({ redirect_to })}`, {
    data: { email: email.trim(), password, data: { full_name: full_name.trim() } },
  });
  res.status(201).json({ session: answer.access_token ? toSession(answer) : null });
}

// Give the address of Google's sign-in page
export async function startGoogleLogin(req, res) {
  const { redirect_to } = req.body;
  if (!isOwnAddress(redirect_to)) return res.status(400).json({ error: "This return address is not allowed." });

  const { code_verifier, challenge } = createCodeSecret();
  const params = new URLSearchParams({
    provider: "google",
    redirect_to,
    // Google always shows its account chooser, so another account than the browser's can be picked
    prompt: "select_account",
    ...challenge,
  });
  res.json({ url: `${SUPABASE_URL}/auth/v1/authorize?${params}`, code_verifier });
}

// Trade the code from Google for a session
export async function exchangeCode(req, res) {
  const { code, code_verifier } = req.body;
  if (!isFilled(code) || !isFilled(code_verifier)) return res.status(400).json({ error: "This link is not valid." });

  res.json(toSession(await callAuth("/token?grant_type=pkce", { data: { auth_code: code, code_verifier } })));
}

// Get a new session before the old one runs out
export async function refreshSession(req, res) {
  const { refresh_token } = req.body;
  if (!isFilled(refresh_token)) return res.status(400).json({ error: "Sign in to continue." });

  res.json(toSession(await callAuth("/token?grant_type=refresh_token", { data: { refresh_token } })));
}

// Sign out on every device
export async function logout(_req, res) {
  try {
    await callAuth("/logout?scope=global", { token: res.locals.token });
  } catch (error) {
    // Already signed out is fine
    if (![401, 403, 404].includes(error.status)) throw error;
  }
  res.json({ success: true });
}

// Email a link to choose a new password. It must also work on another device, so it gets no code challenge
export async function requestPasswordReset(req, res) {
  const { email, redirect_to } = req.body;
  if (!isFilled(email)) return res.status(400).json({ error: "Email is required." });
  if (!isOwnAddress(redirect_to)) return res.status(400).json({ error: "This return address is not allowed." });

  await callAuth(`/recover?${new URLSearchParams({ redirect_to })}`, { data: { email: email.trim() } });
  res.json({ success: true });
}

// Set or change the password. `password_set` tells the Account page that there is one
export async function updatePassword(req, res) {
  const { password } = req.body;
  if (!password) return res.status(400).json({ error: "Password is required." });

  const data = { password, data: { password_set: true } };
  res.json(toUser(await callAuth("/user", { method: "PUT", token: res.locals.token, data })));
}
