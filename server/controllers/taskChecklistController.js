import { getTeamMemberId } from "../lib/getTeamMemberId";
import { isFilled } from "../lib/isFilled";
import { insertTask } from "../lib/saveTask";
import { io } from "../lib/socket";
import { toTaskColumns } from "../lib/taskColumns";

// Each person sees and changes only their own items: the database decides that
const TABLE = "task_checklist_items";
const MAX_LENGTH = 300;
const NOT_FOUND = { error: "This item was not found." };

// Why this item can't be saved, or null when it can. A value that was not sent stays as it is
function findProblem({ title, is_done, sort_order }) {
  if (title !== undefined && !isFilled(title)) return "Enter a title.";
  if (title !== undefined && [...title.trim()].length > MAX_LENGTH) {
    return `An item can have at most ${MAX_LENGTH} characters.`;
  }
  if (is_done !== undefined && typeof is_done !== "boolean") return "The request is not valid.";
  if (sort_order !== undefined && !Number.isFinite(sort_order)) return "The request is not valid.";
  return null;
}

// Get the member's own checklist items of a task, in their order
export async function getChecklist(req, res) {
  const { data } = await res.locals.supabase
    .from(TABLE)
    .select("id, title, is_done, sort_order, created_at")
    .eq("task_id", req.params.id)
    .order("sort_order")
    .throwOnError();
  res.json(data);
}

// Add an item to a task: { title, sort_order }
export async function createChecklistItem(req, res) {
  const { title = null, sort_order } = req.body;
  const problem = findProblem({ title, sort_order });
  if (problem) return res.status(400).json({ error: problem });

  const created_by = await getTeamMemberId(res.locals);
  if (!created_by) return res.status(403).json({ error: "Only a teammate can add an item." });

  await res.locals.supabase
    .from(TABLE)
    .insert({ task_id: req.params.id, title: title.trim(), sort_order, created_by })
    .throwOnError();
  res.status(201).json({ success: true });
}

// Rename, tick or move an item: { title, is_done, sort_order }. Only what was sent changes
export async function updateChecklistItem(req, res) {
  const { title, is_done, sort_order } = req.body;
  const isEmpty = [title, is_done, sort_order].every((value) => value === undefined);
  const problem = isEmpty ? "The request is not valid." : findProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const values = { title: title?.trim(), is_done, sort_order };
  if (is_done !== undefined) {
    values.done_by = is_done ? await getTeamMemberId(res.locals) : null;
    values.done_at = is_done ? new Date().toISOString() : null;
  }
  const { data } = await res.locals.supabase
    .from(TABLE)
    .update(values)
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
    .select("id, title, task:tasks ( id, due_at, due_has_time )")
    .eq("id", req.params.id)
    .maybeSingle()
    .throwOnError();
  if (!item) return res.status(404).json(NOT_FOUND);

  const teamMemberId = await getTeamMemberId(res.locals);
  const people = { assignee_ids: [teamMemberId] };
  const { id: parent_id, due_at, due_has_time } = item.task;
  const columns = {
    ...toTaskColumns({ title: item.title, priority: "medium", due_at, due_has_time, ...people }),
    parent_id,
    created_by_team_member_id: teamMemberId,
  };
  const subtask = await insertTask(supabase, columns, people);
  io.emit("tasks-changed");

  const { data, error } = await supabase.from(TABLE).delete().eq("id", item.id).select("id");
  if (error) console.error(`Removing a checklist item failed: ${error.message}`);
  res.status(201).json({ ...subtask, item_removed: Boolean(data?.length) });
}
