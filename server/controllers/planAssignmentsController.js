import { isId } from "../lib/checkId";
import { PLAN_NOT_FOUND } from "../lib/plans/planColumns";
import { tellOrganisation } from "../lib/tellOrganisation";

// An assignment is one team member on one plan. It is active while ended_at is null
const TABLE = "dc_production_plan_team_members";
const COLUMNS = `id, production_plan_id, member_id, started_at, ended_at,
  production_plans:dc_production_plans ( id, plan_name, client_id, clients:dc_clients ( id, client_name ) )`;

const ALREADY_ASSIGNED = { error: "This team member is already actively assigned to this plan." };

// Get the plans where this member has a role, by name. column: manager_id or shoot_incharge_id
async function findPlansByRole(supabase, column, memberId) {
  const { data } = await supabase
    .from("dc_production_plans")
    .select("id, plan_name, client_id, clients:dc_clients ( id, client_name )")
    .eq(column, memberId)
    .order("plan_name")
    .throwOnError();
  return data;
}

// Get the plans a team member works on, now and before, newest first, and those they manage or shoot
export async function getTeamMemberPlans(req, res) {
  const { supabase } = res.locals;
  const { id } = req.params;
  const [assignments, managed, shot] = await Promise.all([
    supabase.from(TABLE).select(COLUMNS).eq("member_id", id).order("started_at", { ascending: false }).throwOnError(),
    findPlansByRole(supabase, "manager_id", id),
    findPlansByRole(supabase, "shoot_incharge_id", id),
  ]);
  res.json({
    planAssignments: assignments.data,
    roleAssignedPlans: [
      ...managed.map((plan) => ({ ...plan, role: "manager" })),
      ...shot.map((plan) => ({ ...plan, role: "shoot_incharge" })),
    ],
  });
}

// Put a team member on a plan. Someone who was on it before gets a new row, so the history stays
export async function createPlanAssignment(req, res) {
  const { production_plan_id, member_id } = req.body;
  if (!isId(production_plan_id) || !isId(member_id)) return res.status(400).json({ error: "Pick a plan from the list." });

  const { supabase } = res.locals;
  const { data: plan } = await supabase
    .from("dc_production_plans")
    .select(`manager_id, shoot_incharge_id, team:${TABLE} ( member_id )`)
    .eq("id", production_plan_id)
    .is("team.ended_at", null)
    .maybeSingle()
    .throwOnError();
  if (!plan) return res.status(404).json(PLAN_NOT_FOUND);
  if (plan.manager_id === member_id) {
    return res.status(409).json({ error: "This member is already the plan manager." });
  }
  if (plan.shoot_incharge_id === member_id) {
    return res.status(409).json({ error: "This member is already the shoot incharge." });
  }
  if (plan.team.some((row) => row.member_id === member_id)) return res.status(409).json(ALREADY_ASSIGNED);

  const { data, error } = await supabase.from(TABLE).insert({ production_plan_id, member_id }).select("id").single();
  if (error?.code === "23505") return res.status(409).json(ALREADY_ASSIGNED);
  if (error) throw error;
  tellOrganisation(res.locals, "notifications-changed");
  res.status(201).json(data);
}

// End an assignment that is still active. The row stays, as history
export async function endPlanAssignment(req, res) {
  const { data } = await res.locals.supabase
    .from(TABLE)
    .update({ ended_at: new Date().toISOString() })
    .eq("id", req.params.id)
    .is("ended_at", null)
    .select("id")
    .throwOnError();
  if (!data.length) return res.status(404).json({ error: "This assignment was not found, or it has already ended." });
  res.json({ success: true });
}
