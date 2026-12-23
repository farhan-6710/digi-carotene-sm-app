import { callAuth } from "./supabaseAuth";

// Email a client a sign-in link for the portal. The account is made on the first sign-in, and the database links it
// to the client with the same email. No code challenge: the link opens on their own device
export const sendInvite = (email, redirect_to) =>
  callAuth(`/otp?${new URLSearchParams({ redirect_to })}`, { data: { email, create_user: true } });
