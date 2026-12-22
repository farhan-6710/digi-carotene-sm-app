import { mapPostRow } from "@/services/posts/postMappers";
import { mapProductionPlanRow } from "@/services/production-plans/productionPlanMappers";
import { normalizeProjectRow } from "@/services/projects/projectMappers";
import { supabase } from "@/services/supabaseClient";

const toClient = (client) =>
  client?.id ? { id: client.id, client_name: client.client_name ?? "—" } : null;
const toMember = (member) =>
  member?.id ? { id: member.id, member_name: member.member_name ?? "—" } : null;

async function fetchShared(rpc, token) {
  const { data, error } = await supabase.rpc(rpc, { p_token: token });
  if (error) throw error;
  return data;
}

/** A project and its posts for a guest with a share link. Null when the link is unknown. */
export async function fetchSharedProject(token) {
  const shared = await fetchShared("fetch_shared_project", token);
  if (!shared?.project) return null;

  const clients = toClient(shared.client);
  const team_members = shared.manager?.id ? shared.manager : null;
  const project = normalizeProjectRow({ ...shared.project, clients, team_members }, []);
  const projects = { project_name: project.project_name, clients };
  return { project, posts: (shared.posts ?? []).map((row) => mapPostRow({ ...row, projects })) };
}

/** A production plan and its content for a guest with a share link. */
export async function fetchSharedProductionPlan(token) {
  const shared = await fetchShared("fetch_shared_production_plan", token);
  if (!shared?.plan) return null;

  const plan = mapProductionPlanRow({
    ...shared.plan,
    clients: toClient(shared.client),
    manager: toMember(shared.manager),
    shoot_incharge: toMember(shared.shoot_incharge),
  });
  return { plan, contents: shared.items ?? [] };
}
