import { getAllRows } from "../lib/getAllRows";
import { isOwnProject, withTeamMemberIds } from "../lib/projectTeam";
import { getTeamMember } from "../lib/signedInUser";
import { mergeTasks, selectTasks, TASK_COLUMNS, toTask } from "../lib/taskRow";

// Each kind of project: its table, the table of its team, and its column on a task
const PROJECT_KINDS = [
  ["dc_sm_projects", "dc_sm_project_team_members", "sm_project_id"],
  ["dc_dev_projects", "dc_dev_project_team_members", "dev_project_id"],
  ["dc_other_projects", "dc_other_project_team_members", "other_project_id"],
];

// The ids go into the address of the query, so they go in groups
const GROUP_SIZE = 200;

// The tasks of the projects of one kind that this member manages. A manager also gets those they work on
async function getProjectTasks(supabase, member, [table, teamTable, column]) {
  const rows = await getAllRows(
    supabase.from(table).select(`id, manager_id, team:${teamTable} ( member_id )`).is("team.ended_at", null).order("id"),
  );
  const isWanted = (project) =>
    member.team_role === "manager" ? isOwnProject(project, member.id) : project.manager_id === member.id;
  const ids = rows.map(withTeamMemberIds).filter(isWanted).map((project) => project.id);

  const tasks = [];
  for (let from = 0; from < ids.length; from += GROUP_SIZE) {
    const query = selectTasks(supabase).is("parent_id", null).in(column, ids.slice(from, from + GROUP_SIZE));
    tasks.push(...(await getAllRows(query)));
  }
  return tasks;
}

// Get the tasks of the All tasks page, without subtasks. An admin gets all, and a manager those of their own projects.
// Everyone else gets what they raised, are assigned to or follow, and the tasks of projects they manage
export async function getTasks(_req, res) {
  const { supabase } = res.locals;
  const member = await getTeamMember(res.locals);
  if (!member) return res.json([]);

  if (member.team_role === "admin") {
    const tasks = await getAllRows(selectTasks(supabase).is("parent_id", null));
    return res.json(tasks.map(toTask));
  }

  const lists = PROJECT_KINDS.map((kind) => getProjectTasks(supabase, member, kind));
  if (member.team_role !== "manager") {
    // "!inner" keeps only the tasks that this person is on
    const assigned = `${TASK_COLUMNS}, mine:dc_task_assignees!inner ( team_member_id )`;
    const followed = `${TASK_COLUMNS}, mine:dc_task_followers!inner ( team_member_id )`;
    lists.push(
      getAllRows(selectTasks(supabase).is("parent_id", null).eq("created_by_team_member_id", member.id)),
      getAllRows(selectTasks(supabase, assigned).is("parent_id", null).eq("mine.team_member_id", member.id)),
      getAllRows(selectTasks(supabase, followed).is("parent_id", null).eq("mine.team_member_id", member.id)),
    );
  }
  res.json(mergeTasks(await Promise.all(lists)).map(toTask));
}
