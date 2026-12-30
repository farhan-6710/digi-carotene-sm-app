import { isId } from "../lib/checkId";
import { getAllRows } from "../lib/getAllRows";
import { getScope } from "../lib/permissions";
import { getTeamMember } from "../lib/signedInUser";
import { mergeTasks, selectTasks, TASK_COLUMNS, toTask } from "../lib/tasks/taskRow";

const OPEN_STATUSES = ["todo", "in_progress", "in_review", "waiting_on_client", "blocked"];

// "!inner" keeps only the tasks that this person is on
const ASSIGNED = `${TASK_COLUMNS}, mine:dc_task_assignees!inner ( team_member_id )`;
const FOLLOWED = `${TASK_COLUMNS}, mine:dc_task_followers!inner ( team_member_id )`;

// Get the tasks and subtasks of the signed-in member: what they are assigned, plus what waits on their review.
// ?member_id= gets those of a teammate, for who may read all tasks
export async function getMyTasks(req, res) {
  const { member_id } = req.query;
  if (member_id !== undefined && !isId(member_id)) {
    return res.status(400).json({ error: "Pick a teammate from the list." });
  }

  const { supabase } = res.locals;
  const member = await getTeamMember(res.locals);
  if (!member) return res.json([]);
  const personId = member_id ?? member.id;
  if (personId !== member.id && getScope(member, "tasks.read") !== "all") {
    return res.status(403).json({ error: "You can see only your own tasks." });
  }

  const lists = await Promise.all([
    getAllRows(selectTasks(supabase, ASSIGNED).eq("mine.team_member_id", personId)),
    getAllRows(selectTasks(supabase).eq("status", "in_review").eq("reviewer_id", personId)),
  ]);
  res.json(mergeTasks(lists).map(toTask));
}

// Get the open tasks for the Dashboard: the tasks and subtasks the member is assigned to or has to review,
// and the tasks they follow
export async function getNeedsAttention(_req, res) {
  const { supabase } = res.locals;
  const member = await getTeamMember(res.locals);
  if (!member) return res.json([]);

  const selectOpen = (columns) =>
    selectTasks(supabase, columns).in("status", OPEN_STATUSES).eq("mine.team_member_id", member.id);
  const lists = await Promise.all([
    getAllRows(selectOpen(ASSIGNED)),
    getAllRows(selectOpen(FOLLOWED).is("parent_id", null)),
    getAllRows(selectTasks(supabase).eq("status", "in_review").eq("reviewer_id", member.id)),
  ]);
  res.json(mergeTasks(lists).map(toTask));
}
