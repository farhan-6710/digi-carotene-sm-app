const TEAM_TABLE = "dc_production_plan_team_members";

// Put every admin on the team of a plan. An admin who is its manager or shoot incharge is not on the team as well.
// The rest of the team stays as it is. A row is active while ended_at is null
export async function saveAdminsOnPlan(supabase, planId, { manager_id, shoot_incharge_id }) {
  const { data: admins } = await supabase.from("dc_team_members").select("id").eq("team_role", "admin").throwOnError();
  const adminIds = admins.map((admin) => admin.id);
  const { data: rows } = await supabase
    .from(TEAM_TABLE)
    .select("id, member_id, ended_at")
    .eq("production_plan_id", planId)
    .in("member_id", adminIds)
    .throwOnError();
  const now = new Date().toISOString();

  for (const member_id of adminIds) {
    const ownRows = rows.filter((row) => row.member_id === member_id);
    const activeRow = ownRows.find((row) => row.ended_at === null);
    const hasOtherRole = member_id === manager_id || member_id === shoot_incharge_id;

    // Already right
    if (Boolean(activeRow) !== hasOtherRole) continue;

    if (hasOtherRole) {
      await supabase.from(TEAM_TABLE).update({ ended_at: now }).eq("id", activeRow.id).throwOnError();
    } else if (ownRows.length) {
      // Bring back an admin who was on the team before
      const values = { ended_at: null, started_at: now };
      await supabase.from(TEAM_TABLE).update(values).eq("id", ownRows[0].id).throwOnError();
    } else {
      await supabase.from(TEAM_TABLE).insert({ production_plan_id: planId, member_id }).throwOnError();
    }
  }
}
