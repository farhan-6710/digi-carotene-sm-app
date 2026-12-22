// The client that the signed-in user belongs to, from their profile. Null for the team
export async function getClientId({ supabase, userId }) {
  const { data } = await supabase
    .from("profiles")
    .select("client_id")
    .eq("id", userId)
    .maybeSingle()
    .throwOnError();
  return data?.client_id ?? null;
}
