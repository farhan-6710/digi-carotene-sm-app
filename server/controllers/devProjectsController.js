import { isId } from "../lib/checkId";
import { cleanText } from "../lib/cleanText";
import { isCodeLink } from "../lib/isCodeLink";
import { getReachableProjectIds } from "../lib/projects/ownProjects";
import { findProjectProblem, toProjectColumns } from "../lib/projects/projectColumns";
import { endProjectTeam, saveProjectTeam, withTeamMemberIds } from "../lib/projects/projectTeam";
import { getTeamMember } from "../lib/signedInUser";
import { tellOrganisation } from "../lib/tellOrganisation";

const TEAM_TABLE = "dc_dev_project_team_members";
const COLUMNS = `id, project_name, client_id, manager_id, description, repo_url, staging_url, production_url,
  start_date, eta_date, status, created_by, created_at, updated_at, clients:dc_clients ( id, client_name ),
  team_members:manager_id ( id, member_name ), team:${TEAM_TABLE} ( member_id )`;

const STATUSES = ["active", "inactive", "completed"];
const NOT_FOUND = { error: "Project not found." };

// Projects with their active team
const selectProjects = (supabase) => supabase.from("dc_dev_projects").select(COLUMNS).is("team.ended_at", null);

// Development projects have a status. is_active says the same as for the other kinds
const toProject = (row) => ({ ...withTeamMemberIds(row), is_active: row.status === "active" });

// Why this project can't be saved, or null when it can
function findProblem(body) {
  const { status, repo_url, staging_url, production_url } = body;
  if (!STATUSES.includes(status)) return "Pick a status from the list.";
  if ([repo_url, staging_url, production_url].some(isCodeLink)) return "Enter a valid web address.";
  return findProjectProblem(body);
}

// The columns to save
const toColumns = (body) => ({
  ...toProjectColumns(body),
  description: cleanText(body.description),
  repo_url: cleanText(body.repo_url),
  staging_url: cleanText(body.staging_url),
  production_url: cleanText(body.production_url),
  status: body.status,
});

// Get the user's own projects: every one for who may read all, the last changed on top, else those they manage,
// work on or created, by name.
// ?client_id= gets the projects of one client
export async function getDevProjects(req, res) {
  const { client_id } = req.query;
  const { supabase } = res.locals;
  const query = selectProjects(supabase);

  if (client_id !== undefined) {
    if (!isId(client_id)) return res.status(400).json({ error: "The request is not valid." });
    const { data } = await query.eq("client_id", client_id).order("project_name").throwOnError();
    return res.json(data.map(toProject));
  }

  const ids = await getReachableProjectIds(supabase, await getTeamMember(res.locals), "projects.read");
  if (ids) query.in("id", ids).order("project_name");
  else query.order("updated_at", { ascending: false });
  const { data } = await query.throwOnError();
  res.json(data.map(toProject));
}

// Get one project
export async function getDevProject(req, res) {
  const { data } = await selectProjects(res.locals.supabase).eq("id", req.params.id).maybeSingle().throwOnError();
  if (!data) return res.status(404).json(NOT_FOUND);
  res.json(toProject(data));
}

// Create a project, then its team
export async function createDevProject(req, res) {
  const problem = findProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { supabase } = res.locals;
  const { data } = await supabase
    .from("dc_dev_projects")
    .insert(toColumns(req.body))
    .select("id")
    .single()
    .throwOnError();
  await saveProjectTeam(supabase, TEAM_TABLE, data.id, req.body);
  res.status(201).json({ id: data.id });
}

// Update a project. The team comes first: a manager who hands the project over may not change it afterwards
export async function updateDevProject(req, res) {
  const problem = findProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { supabase } = res.locals;
  const { id } = req.params;
  const { data: project } = await supabase.from("dc_dev_projects").select("id").eq("id", id).maybeSingle().throwOnError();
  if (!project) return res.status(404).json(NOT_FOUND);

  if (req.body.status === "active") await saveProjectTeam(supabase, TEAM_TABLE, id, req.body);
  else await endProjectTeam(supabase, TEAM_TABLE, id);

  // The answer holds no project, because the old manager may no longer see it
  const { data } = await supabase
    .from("dc_dev_projects")
    .update(toColumns(req.body))
    .eq("id", id)
    .select("id")
    .throwOnError();
  if (!data.length) return res.status(404).json(NOT_FOUND);
  res.json({ success: true });
}

// Delete a project
export async function deleteDevProject(req, res) {
  const { id } = req.params;
  const { data } = await res.locals.supabase.from("dc_dev_projects").delete().eq("id", id).select("id").throwOnError();
  if (!data.length) return res.status(404).json(NOT_FOUND);
  tellOrganisation(res.locals, "tasks-changed"); // the tasks of the project go with it
  res.json({ success: true });
}
