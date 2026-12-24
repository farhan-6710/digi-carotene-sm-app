// Asks the database to link a login to the client or team member with the same email.
// The save has already worked, so a failure here is only logged
export async function linkLogin(supabase, email) {
  if (!email) return;

  const { error } = await supabase.rpc("dc_link_profile_by_email", { lookup_email: email });
  if (error) console.error(`Could not link a login: ${error.code} ${error.message}`);
}
