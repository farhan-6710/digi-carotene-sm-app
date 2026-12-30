import { isOwnAddress } from "../lib/clientOrigins";
import { isFilled } from "../lib/isFilled";
import { callAuth, toUser } from "../lib/login/supabaseAuth";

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
