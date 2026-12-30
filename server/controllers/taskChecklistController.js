import { isId, isIdList } from "../lib/checkId";
import { isFilled } from "../lib/isFilled";
import { insertTask } from "../lib/tasks/saveTask";
import { getTeamMemberId } from "../lib/signedInUser";
import { getNextPlace, saveOrder } from "../lib/sortOrder";
import { toTaskColumns } from "../lib/tasks/taskColumns";
import { tellOrganisation } from "../lib/tellOrganisation";

// Each person sees and changes only their own items: the database decides that
const TABLE = "dc_task_checklist_items";
const MAX_LENGTH = 300;
const NOT_FOUND = { error: "This item was not found." };

// Why this item can't be saved, or null when it can. A value that was not sent stays as it is
function findProblem({ title, is_done }) {
  if (title !== undefined && !isFilled(title)) return "Enter a title.";
  if (title !== undefined && [...title.trim()].length > MAX_LENGTH) {
    return `An item can have at most ${MAX_LENGTH} characters.`;
  }
  if (is_done !== undefined && typeof is_done !== "boolean") return "The request is not valid.";
  return null;
}

// Get the member's own checklist items of a task, in their order
export async function getChecklist(req, res) {
  const { data } = await res.locals.supabase
    .from(TABLE)
    .select("id, title, is_done")
    .eq("task_id", req.params.id)
    .order("sort_order")
    .order("created_at")
    .throwOnError();
  res.json(data);
}

// Add an item at the end of the checklist: { title }
export async function createChecklistItem(req, res) {
  const { title = null } = req.body;
  const problem = findProblem({ title });
  if (problem) return res.status(400).json({ error: problem });

  const created_by = await getTeamMemberId(res.locals);
  if (!created_by) return res.status(403).json({ error: "Only a teammate can add an item." });

  const { supabase } = res.locals;
  const task_id = req.params.id;
  const sort_order = await getNextPlace(supabase, TABLE, { task_id });
  await supabase.from(TABLE).insert({ task_id, title: title.trim(), sort_order, created_by }).throwOnError();
  res.status(201).json({ success: true });
}

// Save the order of the member's own items of a task: { task_id, ids }, with the id of every item in its new place
export async function updateChecklistOrder(req, res) {
  const { task_id, ids } = req.body;
  if (!isId(task_id) || !isIdList(ids)) return res.status(400).json({ error: "The request is not valid." });

  const problem = await saveOrder(res.locals.supabase, TABLE, { task_id }, ids);
  if (problem) return res.status(problem.status).json({ error: problem.error });
  res.json({ success: true });
}

// Rename or tick an item: { title, is_done }. Only what was sent changes
export async function updateChecklistItem(req, res) {
  const { title, is_done } = req.body;
  const isEmpty = title === undefined && is_done === undefined;
  const problem = isEmpty ? "The request is not valid." : findProblem({ title, is_done });
  if (problem) return res.status(400).json({ error: problem });

  // Ticking also saves who did it and when, and unticking clears both
  const ticked = is_done && { done_by: await getTeamMemberId(res.locals), done_at: new Date().toISOString() };
  const unticked = is_done === false && { done_by: null, done_at: null };
  const { data } = await res.locals.supabase
    .from(TABLE)
    .update({ title: title?.trim(), is_done, ...ticked, ...unticked })
    .eq("id", req.params.id)
    .select("id")
    .throwOnError();
  if (!data.length) return res.status(404).json(NOT_FOUND);
  res.json({ success: true });
}

// Delete an item
export async function deleteChecklistItem(req, res) {
  const { data } = await res.locals.supabase.from(TABLE).delete().eq("id", req.params.id).select("id").throwOnError();
  if (!data.length) return res.status(404).json(NOT_FOUND);
  res.json({ success: true });
}

// Turn an item into a subtask for the member: medium priority, due with the task.
// The subtask comes first, so a failure never loses the item. `item_removed` is false when only the second step failed
export async function turnItemIntoSubtask(req, res) {
  const { supabase } = res.locals;
  const { data: item } = await supabase
    .from(TABLE)
    .select("id, title, task:dc_tasks ( id, due_at, due_has_time )")
    .eq("id", req.params.id)
    .maybeSingle()
    .throwOnError();
  if (!item) return res.status(404).json(NOT_FOUND);

  const teamMemberId = await getTeamMemberId(res.locals);
  const people = { assignee_ids: [teamMemberId] };
  const { id: parent_id, due_at, due_has_time } = item.task;
  const columns = {
    ...toTaskColumns({ title: item.title, priority: "medium", due_at, due_has_time }),
    parent_id,
    created_by_team_member_id: teamMemberId,
  };
  const subtask = await insertTask(supabase, columns, people);
  tellOrganisation(res.locals, "tasks-changed");

  const { data, error } = await supabase.from(TABLE).delete().eq("id", item.id).select("id");
  if (error) console.error(`Removing a checklist item failed: ${error.message}`);
  res.status(201).json({ ...subtask, item_removed: Boolean(data?.length) });
}
