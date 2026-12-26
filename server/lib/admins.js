export const LAST_ADMIN = "This is the only admin. Make someone else an admin first.";

// Get the admins, by name: [{ id, member_name }]. The database gives them to the team and to clients
export async function getAdmins(supabase) {
  const { data } = await supabase.rpc("dc_fetch_admins").throwOnError();
  return data;
}

// True when this team member is the only admin. Without an admin nobody could manage the team any more
export async function isLastAdmin(supabase, memberId) {
  const admins = await getAdmins(supabase);
  return admins.length === 1 && admins[0].id === memberId;
}
