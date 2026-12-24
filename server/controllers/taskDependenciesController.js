import { isId } from "../lib/checkId";

// A link says that one task waits for another. Both columns point to a task, so each side names its own
const TASK = "id, key, title, status";
const WAITS_FOR = `id, task:dc_tasks!dc_task_dependencies_depends_on_id_fkey ( ${TASK} )`;
const WAITING = `id, task:dc_tasks!dc_task_dependencies_task_id_fkey ( ${TASK} )`;

// Get what blocks a task and what it blocks: { blocked_by, blocking }, each a list of { id, task }.
// A link to a task that the user may not see is left out
export async function getTaskDependencies(req, res) {
  const { id } = req.params;
  const links = () => res.locals.supabase.from("dc_task_dependencies");
  const [blockedBy, blocking] = await Promise.all([
    links().select(WAITS_FOR).eq("task_id", id).order("created_at").throwOnError(),
    links().select(WAITING).eq("depends_on_id", id).order("created_at").throwOnError(),
  ]);
  res.json({
    blocked_by: blockedBy.data.filter((link) => link.task),
    blocking: blocking.data.filter((link) => link.task),
  });
}

// Make a task wait for another one: { depends_on_id }.
// The database refuses loops, duplicates and people who may not change the task, and writes the messages
export async function addTaskDependency(req, res) {
  const { depends_on_id } = req.body;
  if (!isId(depends_on_id)) return res.status(400).json({ error: "Pick a task from the list." });

  await res.locals.supabase
    .rpc("dc_task_add_dependency", { p_task_id: req.params.id, p_depends_on_id: depends_on_id })
    .throwOnError();
  res.status(201).json({ success: true });
}

// Remove a link between two tasks
export async function deleteTaskDependency(req, res) {
  const { data } = await res.locals.supabase
    .from("dc_task_dependencies")
    .delete()
    .eq("id", req.params.id)
    .select("id")
    .throwOnError();
  if (!data.length) return res.status(404).json({ error: "This dependency was not found, or you may not remove it." });
  res.json({ success: true });
}
