// True when this team member is the only admin. Without an admin nobody could manage the team any more
export async function isLastAdmin(supabase, memberId) {
  const { data } = await supabase
    .from("dc_team_members")
    .select("id")
    .eq("team_role", "admin")
    .limit(2)
    .throwOnError();
  return data.length === 1 && data[0].id === memberId;
}
