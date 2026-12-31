import { isId } from "../lib/checkId";
import { cleanText } from "../lib/cleanText";
import { finishTaskDelete } from "../lib/files/taskFiles";
import { getAllRows } from "../lib/getAllRows";
import { toClientProject } from "../lib/projects/clientProject";
import { getMemberWithProjectIds } from "../lib/projects/ownProjects";
import { findProjectProblem, toProjectColumns } from "../lib/projects/projectColumns";
import { endProjectTeam, saveProjectTeam, withTeamMemberIds } from "../lib/projects/projectTeam";
import { getTeamMember } from "../lib/signedInUser";

const TEAM_TABLE = "dc_other_project_team_members";
const COLUMNS = `id, project_name, client_id, manager_id, description, start_date, eta_date, is_active,
  created_by, created_at, updated_at, clients:dc_clients ( id, client_name ),
  team_members:manager_id ( id, member_name ), team:${TEAM_TABLE} ( member_id )`;

const NOT_FOUND = { error: "Project not found." };

// Projects with their active team
const selectProjects = (supabase) => supabase.from("dc_other_projects").select(COLUMNS).is("team.ended_at", null);

// Why this project can't be saved, or null when it can
function findProblem(body) {
  const { is_active } = body;
  if (is_active !== undefined && typeof is_active !== "boolean") return "Pick active or inactive.";
  return findProjectProblem(body);
}

// The columns to save. When the form does not send is_active, the database keeps what it has
const toColumns = (body) => ({
  ...toProjectColumns(body),
  description: cleanText(body.description),
  is_active: body.is_active,
});

// Get the user's own projects: every one for who may read all, the last changed on top, else those they manage,
// work on or created, by name.
// ?client_id= gets the projects of one client
export async function getOtherProjects(req, res) {
  const { client_id } = req.query;
  const { supabase } = res.locals;
  const query = selectProjects(supabase);

  if (client_id !== undefined) {
    if (!isId(client_id)) return res.status(400).json({ error: "The request is not valid." });
    const [member, rows] = await Promise.all([
      getTeamMember(res.locals),
      getAllRows(query.eq("client_id", client_id).order("project_name").order("id")),
    ]);
    return res.json(rows.map(member ? withTeamMemberIds : toClientProject));
  }

  const { projectIds: ids } = await getMemberWithProjectIds(res.locals, "projects.read");
  if (ids) query.in("id", ids).order("project_name");
  else query.order("updated_at", { ascending: false });
  const rows = await getAllRows(query.order("id"));
  res.json(rows.map(withTeamMemberIds));
}

// Get one project
export async function getOtherProject(req, res) {
  const [member, { data }] = await Promise.all([
    getTeamMember(res.locals),
    selectProjects(res.locals.supabase).eq("id", req.params.id).maybeSingle().throwOnError(),
  ]);
  if (!data) return res.status(404).json(NOT_FOUND);
  res.json(member ? withTeamMemberIds(data) : toClientProject(data));
}

// Create a project, then its team
export async function createOtherProject(req, res) {
  const problem = findProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { supabase } = res.locals;
  const { data } = await supabase
    .from("dc_other_projects")
    .insert(toColumns(req.body))
    .select("id")
    .single()
    .throwOnError();
  await saveProjectTeam(supabase, TEAM_TABLE, data.id, req.body);
  res.status(201).json({ id: data.id });
}

// Update a project. The team comes first: a manager who hands the project over may not change it afterwards
export async function updateOtherProject(req, res) {
  const problem = findProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { supabase } = res.locals;
  const { id } = req.params;
  const { data: project } = await supabase.from("dc_other_projects").select("id").eq("id", id).maybeSingle().throwOnError();
  if (!project) return res.status(404).json(NOT_FOUND);

  if (req.body.is_active === false) await endProjectTeam(supabase, TEAM_TABLE, id);
  else await saveProjectTeam(supabase, TEAM_TABLE, id, req.body);

  // The answer holds no project, because the old manager may no longer see it
  const { data } = await supabase
    .from("dc_other_projects")
    .update(toColumns(req.body))
    .eq("id", id)
    .select("id")
    .throwOnError();
  if (!data.length) return res.status(404).json(NOT_FOUND);
  res.json({ success: true });
}

// Delete a project
export async function deleteOtherProject(req, res) {
  const { data } = await res.locals.supabase
    .from("dc_other_projects")
    .delete()
    .eq("id", req.params.id)
    .select("id")
    .throwOnError();
  if (!data.length) return res.status(404).json(NOT_FOUND);
  finishTaskDelete(res.locals); // the tasks of the project go with it
  res.json({ success: true });
}
