import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";
import { fetchAdminTeamMembers } from "@/services/team/teamMembersService";

const SEATS = DB.PRODUCTION_PLAN_TEAM_MEMBERS.TABLE;

/** Keep every admin on the plan team (except plan manager / shoot incharge). */
export async function ensureAdminsOnProductionPlan(
  planId: string,
  managerId: string | null | undefined,
  shootInchargeId: string | null | undefined,
): Promise<void> {
  const admins = await fetchAdminTeamMembers();
  if (admins.length === 0) return;

  const roleIds = new Set(
    [managerId, shootInchargeId].filter((id): id is string => Boolean(id)),
  );
  const adminIds = admins.map((admin) => admin.id);

  const { data: existingRows, error } = await supabase
    .from(SEATS)
    .select("id, member_id, ended_at")
    .eq("production_plan_id", planId)
    .in("member_id", adminIds);

  if (error) throw error;

  const rows = existingRows ?? [];

  for (const admin of admins) {
    const memberRows = rows.filter((row) => row.member_id === admin.id);
    const active = memberRows.find((row) => row.ended_at === null);
    const ended = memberRows.find((row) => row.ended_at !== null);

    if (roleIds.has(admin.id)) {
      if (active) {
        await supabase
          .from(SEATS)
          .update({ ended_at: new Date().toISOString() })
          .eq("id", active.id);
      }
      continue;
    }

    if (active) continue;

    if (ended) {
      await supabase
        .from(SEATS)
        .update({ ended_at: null, started_at: new Date().toISOString() })
        .eq("id", ended.id);
    } else {
      await supabase.from(SEATS).insert({
        production_plan_id: planId,
        member_id: admin.id,
      });
    }
  }
}
