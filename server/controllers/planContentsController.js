import { PLAN_NOT_FOUND } from "../lib/planColumns";
import {
  CONTENT_COLUMNS,
  CONTENT_NOT_FOUND,
  CONTENT_TABLE,
  findContentProblem,
  findShootCompletedProblem,
  toContentColumns,
} from "../lib/planContentColumns";
import { io } from "../lib/socket";

// Add content to a plan. New content is never completed or moved to a post yet
export async function createPlanContent(req, res) {
  const problem = findContentProblem({ ...req.body, item_name: req.body.item_name ?? "" });
  if (problem) return res.status(400).json({ error: problem });

  const { supabase } = res.locals;
  const { id } = req.params;
  const { data: plan } = await supabase.from("dc_production_plans").select("id").eq("id", id).maybeSingle().throwOnError();
  if (!plan) return res.status(404).json(PLAN_NOT_FOUND);

  const { data } = await supabase
    .from(CONTENT_TABLE)
    .insert({ production_plan_id: id, ...toContentColumns(req.body) })
    .select(CONTENT_COLUMNS)
    .single()
    .throwOnError();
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
  io.emit("notifications-changed");
  res.json(data);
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
