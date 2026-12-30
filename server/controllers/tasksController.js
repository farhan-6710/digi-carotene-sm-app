import { getAllRows } from "../lib/getAllRows";
import { getTeamMember } from "../lib/signedInUser";
import { selectTasks, toTask } from "../lib/tasks/taskRow";

// Get the tasks of the All tasks page, without subtasks. Row level security picks them: every task, or the user's own.
// Those are what they raised, review, are assigned to or follow, and the tasks of projects they work on
export async function getTasks(_req, res) {
  const member = await getTeamMember(res.locals);
  if (!member) return res.json([]);

  const tasks = await getAllRows(selectTasks(res.locals.supabase).is("parent_id", null));
  res.json(tasks.map(toTask));
}
