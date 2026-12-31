import { countEmails } from "./dailyEmailLimit";
import { callAuth } from "../login/supabaseAuth";

// Email a client or team member a sign-in link for the portal. The account is made on the first sign-in, and the database
// links it to the client or team member with the same email. No code challenge: the link opens on their own device.
// It counts for the daily limit of the organisation that sends it
export async function sendPortalInvite(organisationId, email, redirect_to) {
  countEmails(organisationId, 1);
  await callAuth(`/otp?${new URLSearchParams({ redirect_to })}`, { data: { email, create_user: true } });
}
