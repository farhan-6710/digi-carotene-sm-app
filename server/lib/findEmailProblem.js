// One email opens one portal, so it can't be in both lists
const LISTS = {
  team_members: {
    table: "dc_team_members",
    problem: "This email belongs to a team member. Use another one, or change it on the Team page first.",
  },
  clients: {
    table: "dc_clients",
    problem: "This email belongs to a client. Use another one, or change it on the Clients page first.",
  },
};

// Why this email can't be saved, because it is in the other list: "team_members" or "clients". Null when it is free
export async function findEmailProblem(supabase, email, otherList) {
  if (!email) return null;
  const { table, problem } = LISTS[otherList];

  // Upper and lower case count as the same. %, _ and \ mean something in a search, so make them ordinary characters
  const { data } = await supabase
    .from(table)
    .select("id")
    .ilike("email", email.replace(/[\\%_]/g, "\\$&"))
    .limit(1)
    .throwOnError();
  return data.length ? problem : null;
}
