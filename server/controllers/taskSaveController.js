import { isIdList } from "../lib/checkId";
import { insertTask, saveTaskPeople } from "../lib/tasks/saveTask";
import { getTeamMemberId } from "../lib/signedInUser";
import { findTaskProblem, findTaskProjectProblem, toTaskColumns, toTaskProjectColumns } from "../lib/tasks/taskColumns";
import { emailNewAssignees, getAssigneeIds } from "../lib/emails/taskEmails";
import { tellOrganisation } from "../lib/tellOrganisation";

const CHANGED_BY_OTHERS = "Someone else updated this. Reload the page and try again.";
const DELETE_DENIED = "You can delete only tasks you created that are still To do.";

// The ids of a delete go into its address, so they go in groups
const GROUP_SIZE = 200;

// A new task needs these. null makes the check ask for what was not sent
const REQUIRED = { title: null, priority: null, due_at: null, assignee_ids: [] };

const PROJECT_COLUMNS = ["sm_project_id", "dev_project_id", "other_project_id"];

// Create a task. Answers { id, key, title }
export async function createTask(req, res) {
  const task = { ...REQUIRED, ...req.body };
  const problem = findTaskProjectProblem(task) ?? findTaskProblem(task);
  if (problem) return res.status(400).json({ error: problem });

  const { supabase } = res.locals;
  const teamMemberId = await getTeamMemberId(res.locals);
  if (!teamMemberId) return res.status(403).json({ error: "Only a teammate can create a task." });

  const columns = { ...toTaskColumns(task), ...toTaskProjectColumns(task), created_by_team_member_id: teamMemberId };
  const saved = await insertTask(supabase, columns, task);
  tellOrganisation(res.locals, "tasks-changed");
  emailNewAssignees(res.locals, [saved.id], task.assignee_ids);
  res.status(201).json(saved);
}

// Create a subtask. The database copies the project from the task above it. Answers { id, key, title }
export async function createSubtask(req, res) {
  const { title, description, priority, due_at, due_has_time, assignee_ids } = { ...REQUIRED, ...req.body };
  const subtask = { title, description, priority, due_at, due_has_time, assignee_ids };
  const problem = findTaskProblem({ ...subtask, is_subtask: true });
  if (problem) return res.status(400).json({ error: problem });

  const { supabase } = res.locals;
  const teamMemberId = await getTeamMemberId(res.locals);
  if (!teamMemberId) return res.status(403).json({ error: "Only a teammate can create a subtask." });

  const { data: parent } = await supabase.from("dc_tasks").select("id").eq("id", req.params.id).maybeSingle().throwOnError();
  if (!parent) return res.status(404).json({ error: "This task was not found." });

  const columns = { ...toTaskColumns(subtask), parent_id: parent.id, created_by_team_member_id: teamMemberId };
  const saved = await insertTask(supabase, columns, subtask);
  tellOrganisation(res.locals, "tasks-changed");
  emailNewAssignees(res.locals, [saved.id], assignee_ids);
  res.status(201).json(saved);
}

// Update a task or subtask. Only what was sent changes. With a `version`, a task that someone else changed is left alone
export async function updateTask(req, res) {
  const { id } = req.params;
  const { version } = req.body;
  const hasProject = PROJECT_COLUMNS.some((name) => req.body[name] !== undefined);
  const problem = findTaskProblem(req.body) ?? (hasProject ? findTaskProjectProblem(req.body) : null);
  if (problem) return res.status(400).json({ error: problem });
  if (version !== undefined && !Number.isInteger(version)) return res.status(400).json({ error: CHANGED_BY_OTHERS });

  const { supabase } = res.locals;
  const { assignee_ids = [] } = req.body;
  const oldAssigneeIds = assignee_ids.length ? await getAssigneeIds(supabase, id) : null;

  // The task goes before its people, so an old version changes nothing
  const columns = { ...toTaskColumns(req.body), ...(hasProject && toTaskProjectColumns(req.body)) };
  if (Object.values(columns).some((value) => value !== undefined)) {
    const query = supabase.from("dc_tasks").update(columns).eq("id", id);
    if (version !== undefined) query.eq("version", version);
    const { data } = await query.select("id").throwOnError();
    if (!data.length) return res.status(409).json({ error: CHANGED_BY_OTHERS });
  }

  const isEveryoneSaved = await saveTaskPeople(supabase, id, req.body);
  tellOrganisation(res.locals, "tasks-changed"); // also when someone could not be taken off: the rest is saved
  if (oldAssigneeIds) {
    emailNewAssignees(res.locals, [id], assignee_ids.filter((memberId) => !oldAssigneeIds.includes(memberId)));
  }
  if (!isEveryoneSaved) {
    return res.status(409).json({ error: "Not everyone could be taken off this task. Reload the page and try again." });
  }
  res.json({ success: true });
}

// Delete one task or subtask
export async function deleteTask(req, res) {
  const { data } = await res.locals.supabase.from("dc_tasks").delete().eq("id", req.params.id).select("id").throwOnError();
  if (!data.length) return res.status(404).json({ error: DELETE_DENIED });
  tellOrganisation(res.locals, "tasks-changed");
  res.json({ success: true });
}

// Delete several tasks: { ids }. The database skips those the user may not delete, and then the answer says so
export async function deleteTasks(req, res) {
  if (!isIdList(req.body.ids) || !req.body.ids.length) {
    return res.status(400).json({ error: "Select at least one task." });
  }

  const ids = [...new Set(req.body.ids)];
  let deleted = 0;
  for (let from = 0; from < ids.length; from += GROUP_SIZE) {
    const group = ids.slice(from, from + GROUP_SIZE);
    const { data } = await res.locals.supabase.from("dc_tasks").delete().in("id", group).select("id").throwOnError();
    deleted += data.length;
  }
  if (deleted) tellOrganisation(res.locals, "tasks-changed");
  if (deleted < ids.length) return res.status(404).json({ error: DELETE_DENIED });
  res.json({ success: true });
}
