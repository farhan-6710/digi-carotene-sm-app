import { emailPlanApprovals } from "../lib/emails/approvalEmails";
import { emailClientApproval } from "../lib/emails/clientEmails";
import { isId, isIdList } from "../lib/checkId";
import { sendInBackground } from "../lib/emails/emailTeam";
import { PLAN_NOT_FOUND } from "../lib/plans/planColumns";
import {
  CONTENT_COLUMNS,
  CONTENT_NOT_FOUND,
  CONTENT_TABLE,
  findContentProblem,
  findShootCompletedProblem,
  toContentColumns,
} from "../lib/plans/planContentColumns";
import { getNextPlace, saveOrder } from "../lib/sortOrder";
import { tellOrganisation } from "../lib/tellOrganisation";

// Add content at the end of a plan. New content is never completed or moved to a post yet
export async function createPlanContent(req, res) {
  const problem = findContentProblem({ ...req.body, item_name: req.body.item_name ?? "" });
  if (problem) return res.status(400).json({ error: problem });

  const { supabase } = res.locals;
  const { id } = req.params;
  const { data: plan } = await supabase.from("dc_production_plans").select("id").eq("id", id).maybeSingle().throwOnError();
  if (!plan) return res.status(404).json(PLAN_NOT_FOUND);

  const sort_order = await getNextPlace(supabase, CONTENT_TABLE, { production_plan_id: id });
  const { data } = await supabase
    .from(CONTENT_TABLE)
    .insert({ production_plan_id: id, sort_order, ...toContentColumns(req.body) })
    .select(CONTENT_COLUMNS)
    .single()
    .throwOnError();
  sendInBackground(() => emailClientApproval(res.locals, null, data));
  res.status(201).json(data);
}

// Change content: its details, approvals and "Shoot completed", or only some of them.
// Taking back an approval later leaves "Shoot completed" as it is
export async function updatePlanContent(req, res) {
  const problem = findContentProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { supabase } = res.locals;
  const { id } = req.params;
  const { data: saved } = await supabase
    .from(CONTENT_TABLE)
    .select("manager_approval, shoot_incharge_approval, client_approval, shoot_completed, moved_to_post_id")
    .eq("id", id)
    .maybeSingle()
    .throwOnError();
  if (!saved) return res.status(404).json(CONTENT_NOT_FOUND);
  const completedProblem = findShootCompletedProblem(saved, req.body);
  if (completedProblem) return res.status(400).json({ error: completedProblem });

  const { data } = await supabase
    .from(CONTENT_TABLE)
    .update({ ...toContentColumns(req.body), shoot_completed: req.body.shoot_completed })
    .eq("id", id)
    .select(CONTENT_COLUMNS)
    .maybeSingle()
    .throwOnError();
  if (!data) return res.status(404).json(CONTENT_NOT_FOUND);
  tellOrganisation(res.locals, "notifications-changed");
  sendInBackground(() => emailPlanApprovals(res.locals, saved, data));
  sendInBackground(() => emailClientApproval(res.locals, saved, data));
  res.json(data);
}

// Save the order of the contents of a plan: { plan_id, ids }, with the id of every content in its new place.
// The database checks who may change the contents
export async function updatePlanContentOrder(req, res) {
  const { plan_id, ids } = req.body;
  if (!isId(plan_id) || !isIdList(ids)) return res.status(400).json({ error: "The request is not valid." });

  const problem = await saveOrder(res.locals.supabase, CONTENT_TABLE, { production_plan_id: plan_id }, ids);
  if (problem) return res.status(problem.status).json({ error: problem.error });
  res.json({ success: true });
}

// Delete content. A post that was made from it stays
export async function deletePlanContent(req, res) {
  const { data } = await res.locals.supabase
    .from(CONTENT_TABLE)
    .delete()
    .eq("id", req.params.id)
    .select("id")
    .throwOnError();
  if (!data.length) return res.status(404).json(CONTENT_NOT_FOUND);
  res.json({ success: true });
}
