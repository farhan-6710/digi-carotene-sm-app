// Who the signed-in user is. Every function takes `res.locals`, which carries their login

// The signed-in user as a team member: { id, is_admin, permissions }. Null when they are not in the team.
// Someone without a role has no permissions. lib/permissions.js answers what they may do
export async function getTeamMember({ supabase, userId }) {
  const { data } = await supabase
    .from("dc_profiles")
    .select("team_members:dc_team_members ( id, role:dc_roles ( is_admin, permissions ) )")
    .eq("id", userId)
    .maybeSingle()
    .throwOnError();
  if (!data?.team_members) return null;
  const { id, role } = data.team_members;
  return { id, is_admin: role?.is_admin ?? false, permissions: role?.permissions ?? {} };
}

// True for a team member who has the Admin role
export async function isAdmin(locals) {
  const member = await getTeamMember(locals);
  return member?.is_admin === true;
}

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
