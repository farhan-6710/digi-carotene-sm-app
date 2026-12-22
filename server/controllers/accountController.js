import { isOwnAddress } from "../lib/clientOrigins";
import { isFilled } from "../lib/isFilled";
import { callAuth, toUser } from "../lib/supabaseAuth";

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

// Remove the password login. Only for someone who can still sign in another way
export async function removePassword(_req, res) {
  const { token } = res.locals;
  const { identities } = await callAuth("/user", { method: "GET", token });

  const emailLogin = identities?.find((identity) => identity.provider === "email");
  const hasOtherLogin = identities?.some((identity) => identity.provider !== "email");
  if (!hasOtherLogin) {
    return res
      .status(409)
      .json({ error: "You can't remove your password without another sign-in method (e.g. Google)." });
  }

  if (emailLogin) await callAuth(`/user/identities/${emailLogin.identity_id}`, { method: "DELETE", token });

  const data = { data: { password_set: false } };
  res.json(toUser(await callAuth("/user", { method: "PUT", token, data })));
}
