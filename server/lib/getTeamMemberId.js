// The signed-in user's own team member id, from their profile. Null when they are not in the team
export async function getTeamMemberId({ supabase, userId }) {
  const { data } = await supabase
    .from("profiles")
    .select("team_member_id")
    .eq("id", userId)
    .maybeSingle()
    .throwOnError();
  return data?.team_member_id ?? null;
}
