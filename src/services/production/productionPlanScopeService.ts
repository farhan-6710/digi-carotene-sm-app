import type { TeamMemberRole } from "@/features/team-management/constants/teamMemberRoles";
import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";
import { seesAllProductionPlans } from "@/shared/utils/rbac";

/** Plan ids where the member is manager, shoot incharge, or an active assignee. */
export async function fetchAssignedProductionPlanIds(teamMemberId: string): Promise<string[]> {
  const [managed, incharge, assigned] = await Promise.all([
    supabase.from(DB.PRODUCTION_PLANS.TABLE).select("id").eq("manager_id", teamMemberId),
    supabase.from(DB.PRODUCTION_PLANS.TABLE).select("id").eq("shoot_incharge_id", teamMemberId),
    supabase
      .from(DB.PRODUCTION_PLAN_TEAM_MEMBERS.TABLE)
      .select("production_plan_id")
      .eq("member_id", teamMemberId)
      .is("ended_at", null),
  ]);

  if (managed.error) throw managed.error;
  if (incharge.error) throw incharge.error;
  if (assigned.error) throw assigned.error;

  return [
    ...new Set<string>([
      ...(managed.data ?? []).map((row) => row.id),
      ...(incharge.data ?? []).map((row) => row.id),
      ...(assigned.data ?? []).map((row) => row.production_plan_id),
    ]),
  ];
}

/** `null` = sees every plan; otherwise only these ids (may be empty). */
export async function resolveScopedProductionPlanIds(
  teamRole: TeamMemberRole | null,
  teamMemberId: string | null,
): Promise<string[] | null> {
  if (seesAllProductionPlans(teamRole)) return null;
  if (!teamMemberId) return [];
  return fetchAssignedProductionPlanIds(teamMemberId);
}
