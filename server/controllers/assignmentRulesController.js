import { isIdList } from "../lib/checkId";
import { isFilled } from "../lib/isFilled";
import { getNextPlace, saveOrder } from "../lib/sortOrder";

const TABLE = "dc_assignment_rules";
const COLUMNS = "id, name, conditions, strategy, member_ids, active";
const STRATEGIES = ["round_robin", "fixed"];

const NOT_FOUND = { error: "This rule was not found, or you don't have permission to change it." };

const isTextList = (value) => Array.isArray(value) && value.every(isFilled);

// Why this rule can't be saved, or null when it can
function findProblem({ name, conditions, strategy, member_ids, active }) {
  const { sources, campaign, cities, services } = conditions ?? {};
  if (!isFilled(name)) return "Rule name is required.";
  if (![sources, cities, services].every(isTextList) || typeof campaign !== "string") {
    return "Pick the conditions from the lists.";
  }
  if (!STRATEGIES.includes(strategy)) return "Pick an assignment method from the list.";
  if (!isIdList(member_ids) || !member_ids.length) return "Pick at least one member.";
  if (strategy === "fixed" && member_ids.length > 1) return "A fixed rule assigns to exactly one member.";
  if (typeof active !== "boolean") return "Pick active or not.";
  return null;
}

// The columns to save. The database keeps whose turn it is in rr_pointer, so never send that
function toColumns({ name, conditions, strategy, member_ids, active }) {
  const { sources, campaign, cities, services } = conditions;
  return {
    name: name.trim(),
    conditions: { sources, campaign: campaign.trim(), cities, services },
    strategy,
    member_ids,
    active,
  };
}

// Get the rules in the order in which the database checks them
export async function getAssignmentRules(_req, res) {
  const { data } = await res.locals.supabase
    .from(TABLE)
    .select(COLUMNS)
    .order("sort_order")
    .order("created_at")
    .throwOnError();
  res.json(data);
}

// Create a rule. It is the last one to be checked
export async function createAssignmentRule(req, res) {
  const problem = findProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { supabase } = res.locals;
  const sort_order = await getNextPlace(supabase, TABLE, {});
  await supabase.from(TABLE).insert({ ...toColumns(req.body), sort_order }).throwOnError();
  res.status(201).json({ success: true });
}

// Update a rule
export async function updateAssignmentRule(req, res) {
  const problem = findProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { data } = await res.locals.supabase
    .from(TABLE)
    .update(toColumns(req.body))
    .eq("id", req.params.id)
    .select("id")
    .throwOnError();
  if (!data.length) return res.status(404).json(NOT_FOUND);
  res.json({ success: true });
}

// Save the order in which the rules are checked: { ids }, with the id of every rule in its new place
export async function updateAssignmentRuleOrder(req, res) {
  const { ids } = req.body;
  if (!isIdList(ids)) return res.status(400).json({ error: "The request is not valid." });

  const problem = await saveOrder(res.locals.supabase, TABLE, {}, ids);
  if (problem) return res.status(problem.status).json({ error: problem.error });
  res.json({ success: true });
}

// Switch a rule on or off, and leave the rest of it as it is: { active }
export async function updateAssignmentRuleStatus(req, res) {
  const { active } = req.body;
  if (typeof active !== "boolean") return res.status(400).json({ error: "Pick active or not." });

  const { data } = await res.locals.supabase
    .from(TABLE)
    .update({ active })
    .eq("id", req.params.id)
    .select("id")
    .throwOnError();
  if (!data.length) return res.status(404).json(NOT_FOUND);
  res.json({ success: true });
}

// Delete a rule. The leads it assigned keep their owner
export async function deleteAssignmentRule(req, res) {
  const { data } = await res.locals.supabase
    .from(TABLE)
    .delete()
    .eq("id", req.params.id)
    .select("id")
    .throwOnError();
  if (!data.length) return res.status(404).json(NOT_FOUND);
  res.json({ success: true });
}
