// True for the team except sales. The database knows who that is
export async function isDeliveryTeam(supabase) {
  const { data } = await supabase.rpc("is_delivery_team").throwOnError();
  return data === true;
}
