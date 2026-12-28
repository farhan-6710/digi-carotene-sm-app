// The organisation of the signed-in user. The database shows a person only their own one

// Its id. Null for someone without access, and while the organisation is paused
export async function getOrganisationId(supabase) {
  const { data } = await supabase.rpc("dc_current_organisation_id").throwOnError();
  return data;
}

// Its name, for emails, calendar files and Pulse. On one line, because it goes into subjects and instructions
export async function getOrganisationName(supabase) {
  const { data } = await supabase.from("dc_organisations").select("organisation_name").single().throwOnError();
  return data.organisation_name.replace(/\s+/g, " ");
}
