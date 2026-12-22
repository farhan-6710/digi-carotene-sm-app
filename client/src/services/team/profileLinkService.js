import { supabase } from "@/services/supabaseClient";

// Asks the database to link a login to the team member or client with the same email.
export async function linkProfileByEmail(email) {
  const lookupEmail = email.trim().toLowerCase();
  if (!lookupEmail) {
    return;
  }

  const { error } = await supabase.rpc("link_profile_by_email", {
    lookup_email: lookupEmail,
  });

  if (error) {
    throw error;
  }
}
