// The signed-in user as a team member: { id, team_role }. Null when they are not in the team
export async function getTeamMember({ supabase, userId }) {
  const { data } = await supabase
    .from("profiles")
    .select("team_members ( id, team_role )")
    .eq("id", userId)
    .maybeSingle()
    .throwOnError();
  return data?.team_members ?? null;
}
