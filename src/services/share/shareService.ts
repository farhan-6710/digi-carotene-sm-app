import type { ProductionPlanRow } from "@/features/production-planner/types/rows";
import type { ProductionPlanContent } from "@/features/production-planner/types/types";
import type { SharedPlanView, SharedProjectView } from "@/features/share/types/types";
import type { ProjectListItem } from "@/features/sm-projects/types/types";
import { mapPostRow, type PostRow } from "@/services/posts/postMappers";
import { mapProductionPlanRow } from "@/services/production/productionPlanMappers";
import { normalizeProjectRow, type ProjectRow } from "@/services/projects/projectMappers";
import { supabase } from "@/services/supabaseClient";

type SharedClient = { id?: string; client_name?: string } | null;
type SharedMember = { id?: string; member_name?: string } | null;

const toClient = (client: SharedClient) =>
  client?.id ? { id: client.id, client_name: client.client_name ?? "—" } : null;
const toMember = (member: SharedMember) =>
  member?.id ? { id: member.id, member_name: member.member_name ?? "—" } : null;

async function fetchShared<T>(rpc: string, token: string): Promise<T | null> {
  const { data, error } = await supabase.rpc(rpc, { p_token: token });
  if (error) throw error;
  return data as T | null;
}

/** A project and its posts for a guest with a share link. Null when the link is unknown. */
export async function fetchSharedProject(token: string): Promise<SharedProjectView | null> {
  const shared = await fetchShared<{
    project: ProjectRow | null;
    client: SharedClient;
    manager: ProjectListItem["team_members"];
    posts: PostRow[] | null;
  }>("fetch_shared_project", token);
  if (!shared?.project) return null;

  const clients = toClient(shared.client);
  const team_members = shared.manager?.id ? shared.manager : null;
  const project = normalizeProjectRow({ ...shared.project, clients, team_members }, []);
  const projects = { project_name: project.project_name, clients };
  return { project, posts: (shared.posts ?? []).map((row) => mapPostRow({ ...row, projects })) };
}

/** A production plan and its content for a guest with a share link. */
export async function fetchSharedProductionPlan(token: string): Promise<SharedPlanView | null> {
  const shared = await fetchShared<{
    plan: ProductionPlanRow | null;
    client: SharedClient;
    manager: SharedMember;
    shoot_incharge: SharedMember;
    items: ProductionPlanContent[] | null;
  }>("fetch_shared_production_plan", token);
  if (!shared?.plan) return null;

  const plan = mapProductionPlanRow({
    ...shared.plan,
    clients: toClient(shared.client),
    manager: toMember(shared.manager),
    shoot_incharge: toMember(shared.shoot_incharge),
  });
  return { plan, contents: shared.items ?? [] };
}
