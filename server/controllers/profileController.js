const COLUMNS = `id, role, client_id, team_member_id,
  team_members:dc_team_members ( team_role ), clients:dc_clients ( is_active )`;

// Get the signed-in user's profile, which says what portal they may open, with their team role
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
    return res.json({ ...profile, role: "user", client_id: null, team_role: null });
  }
  res.json({ ...profile, team_role: team_members?.team_role ?? null });
}
