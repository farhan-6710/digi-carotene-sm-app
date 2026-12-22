// The name of a client the user may see, because an ad account also keeps the name of its client
export async function getClientName(supabase, clientId) {
  if (!clientId) return "";
  const { data } = await supabase.from("clients").select("client_name").eq("id", clientId).maybeSingle().throwOnError();
  return data?.client_name ?? "";
}
