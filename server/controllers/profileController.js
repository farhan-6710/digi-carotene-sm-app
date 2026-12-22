const COLUMNS = "id, role, client_id, team_member_id, team_members ( team_role )";

// Get the signed-in user's profile, which says what portal they may open, with their team role
export async function getProfile(_req, res) {
  const { data } = await res.locals.supabase
    .from("profiles")
    .select(COLUMNS)
    .eq("id", res.locals.userId)
    .maybeSingle()
    .throwOnError();
  if (!data) return res.status(404).json({ error: "Your profile was not found." });

  const { team_members, ...profile } = data;
  res.json({ ...profile, team_role: team_members?.team_role ?? null });
}
