import { postToPhpEndpoint } from "@/services/phpEndpointService";

/**
 * Emails an .ics invite for a lead meeting to its attendees (Hostinger PHP + Resend).
 * Returns how many people were emailed.
 */
export async function sendMeetingInvite(meetingId: string): Promise<number> {
  const text = await postToPhpEndpoint("send_meeting_invite.php", { meeting_id: meetingId });
  const body = JSON.parse(text || "{}") as { sent?: number };
  return Number(body.sent ?? 0);
}
