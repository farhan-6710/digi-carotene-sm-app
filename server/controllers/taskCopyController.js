import { getTeamMemberId } from "../lib/getTeamMemberId";
import { notifyNewTask } from "../lib/notifyNewTask";
import { insertTask } from "../lib/saveTask";
import { io } from "../lib/socket";
import { toTaskColumns, toTaskProjectColumns } from "../lib/taskColumns";

const COLUMNS = `id, title, description, priority, type, client_visible, due_at, due_has_time,
  sm_project_id, dev_project_id, other_project_id, client_id, assigned_to_team_member_id,
  task_assignees ( team_member_id ), task_followers ( team_member_id )`;

// The teammates on a task. Old tasks have their only assignee on the task itself
function findAssigneeIds(task) {
  const ids = task.task_assignees.map((row) => row.team_member_id).filter(Boolean);
  if (ids.length || !task.assigned_to_team_member_id) return ids;
  return [task.assigned_to_team_member_id];
}

// Copy a task with its subtasks. All start again as To do, without comments, files and history.
// Answers { id, key, title, failed_subtasks }, where the last one counts the subtasks that could not be copied
export async function copyTask(req, res) {
  const { supabase } = res.locals;
  const teamMemberId = await getTeamMemberId(res.locals);
  if (!teamMemberId) return res.status(403).json({ error: "Only a teammate can create a task." });

  const { data: task } = await supabase
    .from("tasks")
    .select(COLUMNS)
    .eq("id", req.params.id)
    .is("parent_id", null)
    .maybeSingle()
    .throwOnError();
  if (!task) return res.status(404).json({ error: "This task was not found." });
  const { data: subtasks } = await supabase
    .from("tasks")
    .select(COLUMNS)
    .eq("parent_id", task.id)
    .order("created_at")
    .throwOnError();

  const assignee_ids = findAssigneeIds(task);
  if (!assignee_ids.length) return res.status(400).json({ error: "Assign the task to at least one teammate." });
  const people = { assignee_ids, follower_ids: task.task_followers.map((row) => row.team_member_id) };
  const columns = {
    ...toTaskColumns({ ...task, title: `Copy of ${task.title}`, assignee_ids }),
    ...toTaskProjectColumns(task),
    created_by_team_member_id: teamMemberId,
  };
  const copy = await insertTask(supabase, columns, people);
  await notifyNewTask(supabase, copy.id);

  // One after the other, so they keep their order. The copy is there already, so a failure does not stop the rest
  let failed_subtasks = 0;
  for (const subtask of subtasks) {
    // A subtask without a teammate goes to the person who makes the copy. The database copies client_visible
    const ids = findAssigneeIds(subtask);
    const subtaskPeople = { assignee_ids: ids.length ? ids : [teamMemberId] };
    const subtaskColumns = {
      ...toTaskColumns({ ...subtask, ...subtaskPeople, type: undefined, client_visible: undefined }),
      parent_id: copy.id,
      created_by_team_member_id: teamMemberId,
    };
    try {
      await insertTask(supabase, subtaskColumns, subtaskPeople);
    } catch (error) {
      console.error(`Copying a subtask failed: ${error.message}`);
      failed_subtasks += 1;
    }
  }
  io.emit("tasks-changed");
  res.status(201).json({ ...copy, failed_subtasks });
}
