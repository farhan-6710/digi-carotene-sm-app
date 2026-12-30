import { getScope } from "../permissions";
import { getTeamMember } from "../signedInUser";

// The ids of the projects that a member reaches with a permission such as "projects.read" or "posts.read".
// Null means every project. For "own" the database gives those they manage, work on or created
export async function getReachableProjectIds(supabase, member, permission) {
  const scope = getScope(member, permission);
  if (scope === "all") return null;
  if (!scope) return [];
  const { data } = await supabase.rpc("dc_my_project_ids").throwOnError();
  return data;
}

// The signed-in member and the ids of getReachableProjectIds, asked at the same time: { member, projectIds }.
// For lists, where every wait counts
export async function getMemberWithProjectIds(locals, permission) {
  const [member, { data: ownIds }] = await Promise.all([
    getTeamMember(locals),
    locals.supabase.rpc("dc_my_project_ids").throwOnError(),
  ]);
  const scope = getScope(member, permission);
  if (scope === "all") return { member, projectIds: null };
  return { member, projectIds: scope ? ownIds : [] };
}

// The project to save a post on: { id, client_id }. Null when the member may not use it
export async function findPostProject(supabase, member, projectId) {
  const projectIds = await getReachableProjectIds(supabase, member, "posts.read");
  if (projectIds && !projectIds.includes(projectId)) return null;
  const { data } = await supabase
    .from("dc_sm_projects")
    .select("id, client_id")
    .eq("id", projectId)
    .maybeSingle()
    .throwOnError();
  return data;
}
