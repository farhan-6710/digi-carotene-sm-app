import { isOwnProject, withTeamMemberIds } from "./projectTeam";
import { getTeamMember } from "./signedInUser";

const COLUMNS = `id, project_name, client_id, manager_id, clients:dc_clients ( client_name ),
  team:dc_sm_project_team_members ( member_id )`;

// Projects with their active team
const selectProjects = (supabase) => supabase.from("dc_sm_projects").select(COLUMNS).is("team.ended_at", null);

// The ids of the projects whose posts the user sees: those they manage or work on. Null means all, for an admin
export async function getOwnProjectIds(locals) {
  const member = await getTeamMember(locals);
  if (!member) return [];
  if (member.team_role === "admin") return null;

  const { data } = await selectProjects(locals.supabase).throwOnError();
  const projects = data.map(withTeamMemberIds).filter((project) => isOwnProject(project, member.id));
  return projects.map((project) => project.id);
}

// The ids of the projects to get posts of, from the values in the address. Null means every project
export async function getWantedProjectIds({ project_id, client_id, all }, locals) {
  if (project_id) return [project_id];
  if (client_id) {
    const { data } = await locals.supabase.from("dc_sm_projects").select("id").eq("client_id", client_id).throwOnError();
    return data.map((project) => project.id);
  }
  return all === "true" ? null : getOwnProjectIds(locals);
}

// The project to save a post on: any for an admin, else one they manage or work on. Null when they may not use it
export async function findPostProject(projectId, member, supabase) {
  const { data } = await selectProjects(supabase).eq("id", projectId).maybeSingle().throwOnError();
  if (!data) return null;
  const project = withTeamMemberIds(data);
  return member.team_role === "admin" || isOwnProject(project, member.id) ? project : null;
}
