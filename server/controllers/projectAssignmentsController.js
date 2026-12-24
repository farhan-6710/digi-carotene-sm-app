import { isId } from "../lib/checkId";

// The tables of each kind of project, and how a message calls it. An assignment is one team member on one project
const KINDS = {
  sm: { projects: "dc_sm_projects", team: "dc_sm_project_team_members", label: "Project" },
  dev: { projects: "dc_dev_projects", team: "dc_dev_project_team_members", label: "Development project" },
  other: { projects: "dc_other_projects", team: "dc_other_project_team_members", label: "Other project" },
};

const ALREADY_ASSIGNED = { error: "This team member is already actively assigned to this project." };

// For router.param("kind", checkKind): the kind in the address must be one of the three
export function checkKind(_req, res, next, kind) {
  if (!Object.hasOwn(KINDS, kind)) return res.status(404).json({ error: "This address does not exist." });
  next();
}

// Get a member's assignments on one kind of project, now and before
async function findAssignments(supabase, kind, memberId) {
  const { projects, team } = KINDS[kind];
  const { data } = await supabase
    .from(team)
    .select(
      `id, project_id, member_id, started_at, ended_at,
      projects:${projects} ( id, project_name, client_id, clients:dc_clients ( id, client_name ) )`,
    )
    .eq("member_id", memberId)
    .throwOnError();
  return data.map((row) => ({ ...row, project_kind: kind }));
}

// Get the projects of one kind that a member manages
async function findManagedProjects(supabase, kind, memberId) {
  const { data } = await supabase
    .from(KINDS[kind].projects)
    .select("id, project_name, client_id, manager_id, clients:dc_clients ( id, client_name )")
    .eq("manager_id", memberId)
    .throwOnError();
  return data.map((row) => ({ ...row, project_kind: kind }));
}

// Get the projects a team member works on, now and before, and those they manage
export async function getTeamMemberProjects(req, res) {
  const { supabase } = res.locals;
  const kinds = Object.keys(KINDS);
  const [assignments, managedProjects] = await Promise.all([
    Promise.all(kinds.map((kind) => findAssignments(supabase, kind, req.params.id))),
    Promise.all(kinds.map((kind) => findManagedProjects(supabase, kind, req.params.id))),
  ]);
  res.json({
    // Newest first
    assignments: assignments.flat().sort((a, b) => new Date(b.started_at) - new Date(a.started_at)),
    managedProjects: managedProjects.flat().sort((a, b) => a.project_name.localeCompare(b.project_name)),
  });
}

// Put a team member on a project. Someone who was on it before gets a new row, so the history stays
export async function createProjectAssignment(req, res) {
  const { project_id, member_id } = req.body;
  if (!isId(project_id) || !isId(member_id)) return res.status(400).json({ error: "Pick a project from the list." });

  const { supabase } = res.locals;
  const { projects, team, label } = KINDS[req.params.kind];
  const { data: project } = await supabase
    .from(projects)
    .select(`manager_id, team:${team} ( member_id )`)
    .eq("id", project_id)
    .is("team.ended_at", null)
    .maybeSingle()
    .throwOnError();
  if (!project) return res.status(404).json({ error: `${label} not found.` });
  if (project.manager_id === member_id) {
    return res.status(409).json({ error: "This member is already the project manager." });
  }

  if (project.team.some((row) => row.member_id === member_id)) return res.status(409).json(ALREADY_ASSIGNED);

  const { data, error } = await supabase.from(team).insert({ project_id, member_id }).select("id").single();
  if (error?.code === "23505") return res.status(409).json(ALREADY_ASSIGNED);
  if (error) throw error;
  res.status(201).json(data);
}

// End an assignment that is still active. The row stays, as history
export async function endProjectAssignment(req, res) {
  const { data } = await res.locals.supabase
    .from(KINDS[req.params.kind].team)
    .update({ ended_at: new Date().toISOString() })
    .eq("id", req.params.id)
    .is("ended_at", null)
    .select("id")
    .throwOnError();
  if (!data.length) return res.status(404).json({ error: "This assignment was not found, or it has already ended." });
  res.json({ success: true });
}
