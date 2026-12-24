// Who the signed-in user is. Every function takes `res.locals`, or the Supabase client that carries their login

// The signed-in user as a team member: { id, team_role }. Null when they are not in the team
export async function getTeamMember({ supabase, userId }) {
  const { data } = await supabase
    .from("dc_profiles")
    .select("team_members:dc_team_members ( id, team_role )")
    .eq("id", userId)
    .maybeSingle()
    .throwOnError();
  return data?.team_members ?? null;
}

// True for a team member who is an admin or a manager
export const isAdminOrManager = (member) => ["admin", "manager"].includes(member?.team_role);

// True for a team member who may import and export leads
export const canImportLeads = (member) => ["admin", "sales_manager"].includes(member?.team_role);

// The signed-in user's own team member id, from their profile. Null when they are not in the team
export async function getTeamMemberId({ supabase, userId }) {
  const { data } = await supabase
    .from("dc_profiles")
    .select("team_member_id")
    .eq("id", userId)
    .maybeSingle()
    .throwOnError();
  return data?.team_member_id ?? null;
}

// The client that the signed-in user belongs to, from their profile. Null for the team and for an inactive client
export async function getClientId({ supabase, userId }) {
  const { data } = await supabase
    .from("dc_profiles")
    .select("client_id, clients:dc_clients ( is_active )")
    .eq("id", userId)
    .maybeSingle()
    .throwOnError();
  return data?.clients?.is_active ? data.client_id : null;
}

// True for the team except sales. The database knows who that is
export async function isDeliveryTeam(supabase) {
  const { data } = await supabase.rpc("dc_is_delivery_team").throwOnError();
  return data === true;
}
