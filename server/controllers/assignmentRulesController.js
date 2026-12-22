import { isId } from "../lib/checkId";
import { isFilled } from "../lib/isFilled";

const TABLE = "assignment_rules";
const COLUMNS = "id, name, conditions, strategy, member_ids, active, priority";
const STRATEGIES = ["round_robin", "fixed"];

const NOT_FOUND = { error: "This rule was not found, or only admins can change it." };

const isTextList = (value) => Array.isArray(value) && value.every(isFilled);

// Why this rule can't be saved, or null when it can
function findProblem({ name, conditions, strategy, member_ids, priority, active }) {
  const { sources, campaign, cities, services } = conditions ?? {};
  if (!isFilled(name)) return "Rule name is required.";
  if (![sources, cities, services].every(isTextList) || typeof campaign !== "string") {
    return "Pick the conditions from the lists.";
  }
  if (!STRATEGIES.includes(strategy)) return "Pick a strategy from the list.";
  if (!Array.isArray(member_ids) || !member_ids.length || !member_ids.every(isId)) return "Pick at least one member.";
  if (strategy === "fixed" && member_ids.length > 1) return "A fixed rule assigns to exactly one member.";
  if (!Number.isInteger(priority)) return "Priority must be a whole number.";
  if (typeof active !== "boolean") return "Pick active or not.";
  return null;
}

// The columns to save. The database keeps whose turn it is in rr_pointer, so never send that
function toColumns({ name, conditions, strategy, member_ids, priority, active }) {
  const { sources, campaign, cities, services } = conditions;
  return {
    name: name.trim(),
    conditions: { sources, campaign: campaign.trim(), cities, services },
    strategy,
    member_ids,
    priority,
    active,
  };
}

// Get the rules in the order in which the database checks them
export async function getAssignmentRules(_req, res) {
  const { data } = await res.locals.supabase
    .from(TABLE)
    .select(COLUMNS)
    .order("priority")
    .order("created_at")
    .throwOnError();
  res.json(data);
}

// Create a rule
export async function createAssignmentRule(req, res) {
  const problem = findProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  await res.locals.supabase.from(TABLE).insert(toColumns(req.body)).throwOnError();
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
