const COLUMNS = `id, role, client_id, team_member_id,
  team_members:dc_team_members ( role:dc_roles ( id, name, is_admin, permissions ) ), clients:dc_clients ( is_active )`;

// What a team member may do. Without a role that is nothing
const toAccess = ({ role }) => ({
  role_id: role?.id ?? null,
  role_name: role?.name ?? null,
  is_admin: role?.is_admin ?? false,
  permissions: role?.permissions ?? {},
});

// Get the signed-in user's profile, which says what portal they may open. `access` says what a team member may do,
// and is null for everyone else
export async function getProfile(_req, res) {
  const { data } = await res.locals.supabase
    .from("dc_profiles")
    .select(COLUMNS)
    .eq("id", res.locals.userId)
    .maybeSingle()
    .throwOnError();
  if (!data) return res.status(404).json({ error: "Your profile was not found." });

  const { team_members, clients, ...profile } = data;
  // An inactive client has no portal. The database may hide its row, so a client that is not there counts as inactive
  if (profile.role === "client" && !clients?.is_active) {
    return res.json({ ...profile, role: "user", client_id: null, access: null });
  }
  res.json({ ...profile, access: team_members && toAccess(team_members) });
}
