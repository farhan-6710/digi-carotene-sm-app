import { isId } from "../lib/checkId";
import { getAllRows } from "../lib/getAllRows";
import { getClientId, getTeamMember, isAdminOrManager } from "../lib/signedInUser";
import { selectTasks, TASK_COLUMNS, toClientTask, toTask } from "../lib/taskRow";

// The same answer for a task that is missing and one that is hidden
const NOT_FOUND = { error: "Task not found." };

const TASK_KEY = /^[a-z]+-\d+$/i;

// The keys go into the address of the query, so they go in groups
const GROUP_SIZE = 200;

// The database shows a task to everyone on its project. The page is only for admins, managers, the project manager,
// and the people of the task: who raised, reviews, does or follows it
function mayOpenTask(task, member) {
  if (isAdminOrManager(member)) return true;
  const people = [
    task.projects?.manager_id,
    task.created_by_team_member_id,
    task.reviewer_id,
    task.assigned_to_team_member_id,
    ...task.assignees.map((assignee) => assignee.team_member_id),
    ...task.followers.map((follower) => follower.id),
  ];
  return people.includes(member.id);
}

// One task by its id or key. Null when it does not exist or the database hides it from the user
async function findTask(supabase, column, value) {
  const { data } = await selectTasks(supabase).eq(column, value).maybeSingle().throwOnError();
  return data && toTask(data);
}

// Get one task or subtask, by its id or by a key such as DC-12. A subtask comes with the id, key and title of its parent,
// and only those who may open the parent may open it. A client gets only what the client portal shows
export async function getTask(req, res) {
  const { idOrKey } = req.params;
  const isKey = TASK_KEY.test(idOrKey);
  if (!isKey && !isId(idOrKey)) return res.status(404).json(NOT_FOUND);

  const { supabase } = res.locals;
  const [member, task] = await Promise.all([
    getTeamMember(res.locals),
    isKey ? findTask(supabase, "key", idOrKey.toUpperCase()) : findTask(supabase, "id", idOrKey),
  ]);
  if (!task) return res.status(404).json(NOT_FOUND);
  const parent = task.parent_id ? await findTask(supabase, "id", task.parent_id) : null;
  if (task.parent_id && !parent) return res.status(404).json(NOT_FOUND);
  if (member && !mayOpenTask(parent ?? task, member)) return res.status(404).json(NOT_FOUND);
  const { id, title, key } = parent ?? {};
  res.json(
    member
      ? { ...task, parent: parent && { id, title, key } }
      : { ...toClientTask(task), parent: parent && { id, title } },
  );
}

// Get the subtasks of a task, oldest first
export async function getSubtasks(req, res) {
  const { supabase } = res.locals;
  const query = supabase
    .from("tasks")
    .select(TASK_COLUMNS)
    .eq("parent_id", req.params.id)
    .order("created_at")
    .order("id");
  const subtasks = (await getAllRows(query)).map(toTask);
  const member = await getTeamMember(res.locals);
  res.json(member ? subtasks : subtasks.map(toClientTask));
}

// Get what happened to a task, the newest first
export async function getTaskActivity(req, res) {
  const query = res.locals.supabase
    .from("task_activity")
    .select("id, action, field, old_value, new_value, created_at, actor:team_members!actor_id ( member_name )")
    .eq("task_id", req.params.id)
    .order("created_at", { ascending: false })
    .order("id");
  const entries = await getAllRows(query);
  res.json(entries.map((entry) => ({ ...entry, actor: entry.actor?.member_name ?? null })));
}

// Get the title and status of the tasks with these keys: { keys }. Unknown, deleted and hidden ones are left out.
// A POST, because the keys of a long chat do not fit in an address
export async function findTasksByKey(req, res) {
  const { keys } = req.body;
  if (!Array.isArray(keys) || !keys.every((key) => TASK_KEY.test(key))) {
    return res.status(400).json({ error: "The request is not valid." });
  }

  const tasks = [];
  for (let from = 0; from < keys.length; from += GROUP_SIZE) {
    const { data } = await res.locals.supabase
      .from("tasks")
      .select("id, key, title, status")
      .in("key", keys.slice(from, from + GROUP_SIZE))
      .is("deleted_at", null)
      .throwOnError();
    tasks.push(...data);
  }
  res.json(tasks);
}

// Get the tasks of the signed-in client, without subtasks and the newest change first. The database shows a client
// only the tasks on their own projects that are marked as visible to them
export async function getClientTasks(_req, res) {
  const clientId = await getClientId(res.locals);
  if (!clientId) return res.json([]);

  const rows = await getAllRows(selectTasks(res.locals.supabase).is("parent_id", null));
  res.json(rows.map((row) => toClientTask(toTask(row))));
}
