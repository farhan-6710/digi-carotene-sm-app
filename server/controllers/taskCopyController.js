import { insertTask } from "../lib/tasks/saveTask";
import { getTeamMemberId } from "../lib/signedInUser";
import { toTaskColumns, toTaskProjectColumns } from "../lib/tasks/taskColumns";
import { emailNewAssignees } from "../lib/emails/taskEmails";
import { tellOrganisation } from "../lib/tellOrganisation";

const COLUMNS = `id, title, description, priority, type, client_visible, due_at, due_has_time,
  sm_project_id, dev_project_id, other_project_id,
  task_assignees:dc_task_assignees ( team_member_id ), task_followers:dc_task_followers ( team_member_id )`;

// The teammates on a task
const findAssigneeIds = (task) => task.task_assignees.map((row) => row.team_member_id);

// Copy a task with its subtasks. All start again as To do, without comments and history.
// Answers { id, key, title, failed_subtasks }, where the last one counts the subtasks that could not be copied
export async function copyTask(req, res) {
  const { supabase } = res.locals;
  const teamMemberId = await getTeamMemberId(res.locals);
  if (!teamMemberId) return res.status(403).json({ error: "Only a teammate can create a task." });

  const { data: task } = await supabase
    .from("dc_tasks")
    .select(COLUMNS)
    .eq("id", req.params.id)
    .is("parent_id", null)
    .maybeSingle()
    .throwOnError();
  if (!task) return res.status(404).json({ error: "This task was not found." });
  const { data: subtasks } = await supabase
    .from("dc_tasks")
    .select(COLUMNS)
    .eq("parent_id", task.id)
    .order("created_at")
    .throwOnError();

  const assignee_ids = findAssigneeIds(task);
  if (!assignee_ids.length) return res.status(400).json({ error: "Assign the task to at least one teammate." });
  const people = { assignee_ids, follower_ids: task.task_followers.map((row) => row.team_member_id) };
  const columns = {
    ...toTaskColumns({ ...task, title: `Copy of ${task.title}` }),
    ...toTaskProjectColumns(task),
    created_by_team_member_id: teamMemberId,
  };
  const copy = await insertTask(supabase, columns, people);

  // One after the other, so they keep their order. The copy is there already, so a failure does not stop the rest
  let failed_subtasks = 0;
  let copiedAssigneeIds = assignee_ids;
  for (const subtask of subtasks) {
    // A subtask without a teammate goes to the person who makes the copy. The database copies client_visible
    const ids = findAssigneeIds(subtask);
    const subtaskPeople = { assignee_ids: ids.length ? ids : [teamMemberId] };
    const subtaskColumns = {
      ...toTaskColumns({ ...subtask, type: undefined, client_visible: undefined }),
      parent_id: copy.id,
      created_by_team_member_id: teamMemberId,
    };
    try {
      await insertTask(supabase, subtaskColumns, subtaskPeople);
      copiedAssigneeIds = [...copiedAssigneeIds, ...subtaskPeople.assignee_ids];
    } catch (error) {
      console.error(`Copying a subtask failed: ${error.message}`);
      failed_subtasks += 1;
    }
  }
  tellOrganisation(res.locals, "tasks-changed");
  emailNewAssignees(res.locals, [copy.id], copiedAssigneeIds); // one email each, also for who is on several
  res.status(201).json({ ...copy, failed_subtasks });
}
