import { isId } from "../lib/checkId";
import { finishTaskDelete } from "../lib/files/taskFiles";
import { getAllRows } from "../lib/getAllRows";
import { toClientProject } from "../lib/projects/clientProject";
import { getMemberWithProjectIds } from "../lib/projects/ownProjects";
import { endProjectTeam, saveProjectTeam, withTeamMemberIds } from "../lib/projects/projectTeam";
import { findSmProjectProblem, findSocialsProblem, toSmProjectColumns, toSocials } from "../lib/projects/smProjectColumns";
import { getTeamMember } from "../lib/signedInUser";

const TEAM_TABLE = "dc_sm_project_team_members";
const COLUMNS = `id, project_name, client_id, socials, manager_id, start_date, eta_date, is_active,
  committed_single_posts, committed_carousels, committed_reels, committed_stories, committed_videos,
  created_by, created_at, updated_at, clients:dc_clients ( id, client_name ), team_members:manager_id ( id, member_name ),
  team:${TEAM_TABLE} ( member_id )`;

const NOT_FOUND = { error: "Project not found." };

// Projects with their active team
const selectProjects = (supabase) => supabase.from("dc_sm_projects").select(COLUMNS).is("team.ended_at", null);

// Get the user's own projects: every one for who may read all, else those they manage, work on or created.
// ?client_id= gets the projects of one client, and ?all=true every project the user may open
export async function getProjects(req, res) {
  const { client_id, all } = req.query;
  if (client_id !== undefined && !isId(client_id)) return res.status(400).json({ error: "The request is not valid." });

  const query = selectProjects(res.locals.supabase).order("project_name").order("id");
  if (client_id) query.eq("client_id", client_id);
  if (client_id || all === "true") {
    const [member, rows] = await Promise.all([getTeamMember(res.locals), getAllRows(query)]);
    const projects = rows.map(withTeamMemberIds);
    return res.json(member ? projects : projects.map(toClientProject));
  }

  const { projectIds: ids } = await getMemberWithProjectIds(res.locals, "projects.read");
  if (ids) query.in("id", ids);
  const rows = await getAllRows(query);
  res.json(rows.map(withTeamMemberIds));
}

// Get one project
export async function getProject(req, res) {
  const [member, { data }] = await Promise.all([
    getTeamMember(res.locals),
    selectProjects(res.locals.supabase).eq("id", req.params.id).maybeSingle().throwOnError(),
  ]);
  if (!data) return res.status(404).json(NOT_FOUND);
  const project = withTeamMemberIds(data);
  res.json(member ? project : toClientProject(project));
}

// Create a project, then its team
export async function createProject(req, res) {
  const problem = findSmProjectProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { supabase } = res.locals;
  const { data } = await supabase
    .from("dc_sm_projects")
    .insert(toSmProjectColumns(req.body))
    .select("id")
    .single()
    .throwOnError();
  await saveProjectTeam(supabase, TEAM_TABLE, data.id, req.body);
  res.status(201).json({ id: data.id });
}

// Update a project. The team comes first: a manager who hands the project over may not change it afterwards
export async function updateProject(req, res) {
  const problem = findSmProjectProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { supabase } = res.locals;
  const { id } = req.params;
  const { data: project } = await supabase.from("dc_sm_projects").select("id").eq("id", id).maybeSingle().throwOnError();
  if (!project) return res.status(404).json(NOT_FOUND);

  if (req.body.is_active === false) await endProjectTeam(supabase, TEAM_TABLE, id);
  else await saveProjectTeam(supabase, TEAM_TABLE, id, req.body);

  // The answer holds no project, because the old manager may no longer see it
  const { data } = await supabase
    .from("dc_sm_projects")
    .update(toSmProjectColumns(req.body))
    .eq("id", id)
    .select("id")
    .throwOnError();
  if (!data.length) return res.status(404).json(NOT_FOUND);
  res.json({ success: true });
}

// Update only the social links, for who has the permission for these but not for the rest of a project
export async function updateProjectSocials(req, res) {
  const { socials } = req.body;
  const problem = findSocialsProblem(socials);
  if (problem) return res.status(400).json({ error: problem });

  const { data } = await res.locals.supabase
    .from("dc_sm_projects")
    .update({ socials: toSocials(socials) })
    .eq("id", req.params.id)
    .select("id")
    .throwOnError();
  if (!data.length) return res.status(404).json(NOT_FOUND);
  res.json({ success: true });
}

// Delete a project
export async function deleteProject(req, res) {
  const { data, error } = await res.locals.supabase.from("dc_sm_projects").delete().eq("id", req.params.id).select("id");
  if (error?.code === "23503") {
    return res.status(409).json({
      error: "This project has scheduled posts. Remove or reassign those posts first.",
    });
  }
  if (error) throw error;
  if (!data.length) return res.status(404).json(NOT_FOUND);
  finishTaskDelete(res.locals); // the tasks of the project go with it
  res.json({ success: true });
}
