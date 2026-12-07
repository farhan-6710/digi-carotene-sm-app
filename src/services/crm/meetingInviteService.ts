import { supabase } from "@/services/supabaseClient";

/**
 * Emails an .ics invite for a lead meeting to its attendees (Hostinger PHP + Resend).
 * The PHP endpoint checks the caller's Supabase session. Env: VITE_GROWTH_PHP_BASE_URL.
 * Returns how many people were emailed.
 */
export async function sendMeetingInvite(meetingId: string): Promise<number> {
  const baseUrl = (import.meta.env.VITE_GROWTH_PHP_BASE_URL ?? "").replace(/\/$/, "");
  if (!baseUrl) {
    throw new Error("Meeting invites are not configured. Set VITE_GROWTH_PHP_BASE_URL.");
  }

  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Sign in again to send the invite.");

  const response = await fetch(`${baseUrl}/send_meeting_invite.php`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ meeting_id: meetingId }),
  });

  const text = (await response.text()).trim();
  if (!response.ok) {
    throw new Error(text.slice(0, 300) || `Invite failed (HTTP ${response.status}).`);
  }
  const body = JSON.parse(text || "{}") as { sent?: number };
  return Number(body.sent ?? 0);
}
