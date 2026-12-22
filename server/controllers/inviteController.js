import { isOwnAddress } from "../lib/clientOrigins";
import { isFilled } from "../lib/isFilled";
import { callAuth } from "../lib/supabaseAuth";

// Email a client a sign-in link for the portal. The account is made on the first sign-in, and the
// database links it to the client with the same email. No code challenge: the link opens on their own device
export async function sendInvite(req, res) {
  const { email, redirect_to } = req.body;
  if (!isFilled(email)) return res.status(400).json({ error: "Email is required." });
  if (!isOwnAddress(redirect_to)) return res.status(400).json({ error: "This return address is not allowed." });

  // Only the team may invite
  const { data: profile } = await res.locals.supabase
    .from("profiles")
    .select("role, team_member_id")
    .eq("id", res.locals.userId)
    .maybeSingle()
    .throwOnError();
  if (profile?.role !== "team" || !profile.team_member_id) {
    return res.status(403).json({ error: "Only the team can invite clients." });
  }

  await callAuth(`/otp?${new URLSearchParams({ redirect_to })}`, {
    data: { email: email.trim().toLowerCase(), create_user: true },
  });
  res.json({ success: true });
}
