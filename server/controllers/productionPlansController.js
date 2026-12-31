import { isId, isIdList } from "../lib/checkId";
import { getAllRows } from "../lib/getAllRows";
import { saveAdminsOnPlan } from "../lib/plans/planAdmins";
import { findPlanProblem, PLAN_COLUMNS, PLAN_NOT_FOUND, toPlanColumns } from "../lib/plans/planColumns";
import { CONTENT_COLUMNS, CONTENT_TABLE } from "../lib/plans/planContentColumns";
import { tellOrganisation } from "../lib/tellOrganisation";
import { toGroups } from "../lib/toGroups";

const TABLE = "dc_production_plans";
const SOME_NOT_DELETED = "Some plans were not deleted: they are already gone, or you may not delete them.";

// How far each content is, for the progress in the list
const PROGRESS_COLUMNS =
  "id, manager_approval, shoot_incharge_approval, client_approval, shoot_completed, moved_to_post_id";

// Get the user's own plans with how far their contents are, latest shoot first. ?client_id= gets those of one client.
// Row level security picks them: every one, or those they manage, shoot, work on or created,
// and for a client their own
export async function getProductionPlans(req, res) {
  const { client_id } = req.query;
  if (client_id !== undefined && !isId(client_id)) return res.status(400).json({ error: "The request is not valid." });

  const query = res.locals.supabase
    .from(TABLE)
    .select(`${PLAN_COLUMNS}, contents:${CONTENT_TABLE} ( ${PROGRESS_COLUMNS} )`)
    .order("shoot_date", { ascending: false })
    .order("id");
  if (client_id) query.eq("client_id", client_id);
  res.json(await getAllRows(query));
}

// Get one plan with its contents, in their order
export async function getProductionPlan(req, res) {
  const { data } = await res.locals.supabase
    .from(TABLE)
    .select(`${PLAN_COLUMNS}, contents:${CONTENT_TABLE} ( ${CONTENT_COLUMNS} )`)
    .eq("id", req.params.id)
    .order("sort_order", { referencedTable: "contents" })
    .order("created_at", { referencedTable: "contents" })
    .maybeSingle()
    .throwOnError();
  if (!data) return res.status(404).json(PLAN_NOT_FOUND);
  res.json(data);
}

// Create a plan, then put the admins on its team
export async function createProductionPlan(req, res) {
  const problem = findPlanProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { supabase } = res.locals;
  const { data } = await supabase.from(TABLE).insert(toPlanColumns(req.body)).select("id").single().throwOnError();
  await saveAdminsOnPlan(supabase, data.id, req.body);
  tellOrganisation(res.locals, "notifications-changed");
  res.status(201).json(data);
}

// Update a plan, then put the admins on its team
export async function updateProductionPlan(req, res) {
  const problem = findPlanProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { supabase } = res.locals;
  const { id } = req.params;
  const { data } = await supabase
    .from(TABLE)
    .update(toPlanColumns(req.body))
    .eq("id", id)
    .select("id")
    .throwOnError();
  if (!data.length) return res.status(404).json(PLAN_NOT_FOUND);
  await saveAdminsOnPlan(supabase, id, req.body);
  tellOrganisation(res.locals, "notifications-changed");
  res.json({ success: true });
}

// Delete a plan with its contents and team. Its shoots and the posts made from it stay
export async function deleteProductionPlan(req, res) {
  const { data } = await res.locals.supabase.from(TABLE).delete().eq("id", req.params.id).select("id").throwOnError();
  if (!data.length) return res.status(404).json(PLAN_NOT_FOUND);
  res.json({ success: true });
}

// Delete several plans at once: { ids }. The database skips those the user may not delete, and then the answer says so
export async function deleteProductionPlans(req, res) {
  if (!isIdList(req.body.ids) || !req.body.ids.length) {
    return res.status(400).json({ error: "Pick plans from the list." });
  }

  const ids = [...new Set(req.body.ids)];
  let deleted = 0;
  for (const group of toGroups(ids)) {
    const { data } = await res.locals.supabase.from(TABLE).delete().in("id", group).select("id").throwOnError();
    deleted += data.length;
  }
  if (deleted < ids.length) return res.status(404).json({ error: SOME_NOT_DELETED });
  res.json({ success: true });
}
