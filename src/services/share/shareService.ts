import type { Post } from "@/features/posts-management/types/types";
import type { ProductionPlanContent } from "@/features/production-planner/types/types";
import type { ProductionPlanRow } from "@/features/production-planner/types/rows";
import { mapProductionPlanRow } from "@/services/production/productionPlanMappers";
import { mapPostRow, type PostRow } from "@/services/posts/postMappers";
import type { ProjectListItem } from "@/features/sm-projects/types/types";
import type {
  SharedPlanView,
  SharedProjectView,
} from "@/features/share/types/types";
import { supabase } from "@/services/supabaseClient";

type SharedClient = {
  id?: string;
  client_name?: string;
  email?: string | null;
} | null;

export async function fetchSharedProject(
  token: string,
): Promise<SharedProjectView | null> {
  const { data, error } = await supabase.rpc("fetch_shared_project", {
    p_token: token,
  });
  if (error) throw error;
  if (!data) return null;

  const payload = data as {
    project: Record<string, unknown> | null;
    client: SharedClient;
    manager: ProjectListItem["team_members"];
    posts: PostRow[] | null;
  };
  if (!payload.project) return null;

  const projectRow = payload.project;
  const client = payload.client;
  const project: ProjectListItem = {
    id: String(projectRow.id),
    project_name: String(projectRow.project_name ?? ""),
    client_id: String(projectRow.client_id ?? ""),
    socials: (projectRow.socials as ProjectListItem["socials"]) ?? null,
    manager_id: String(projectRow.manager_id ?? ""),
    start_date: projectRow.start_date
      ? String(projectRow.start_date)
      : null,
    eta_date: projectRow.eta_date ? String(projectRow.eta_date) : null,
    is_active: Boolean(projectRow.is_active ?? true),
    committed_single_posts: Number(projectRow.committed_single_posts ?? 0),
    committed_carousels: Number(projectRow.committed_carousels ?? 0),
    committed_reels: Number(projectRow.committed_reels ?? 0),
    committed_stories: Number(projectRow.committed_stories ?? 0),
    committed_videos: Number(projectRow.committed_videos ?? 0),
    created_at: String(projectRow.created_at ?? ""),
    updated_at: String(projectRow.updated_at ?? ""),
    clients: client?.id
      ? { id: client.id, client_name: client.client_name ?? "—" }
      : null,
    team_members: payload.manager?.id ? payload.manager : null,
    team_member_ids: [],
  };

  const nestedProjects = {
    project_name: project.project_name,
    clients: project.clients
      ? { client_name: project.clients.client_name }
      : null,
  };
  const posts: Post[] = (payload.posts ?? []).map((row) =>
    mapPostRow({ ...row, projects: nestedProjects }),
  );

  return {
    project,
    posts,
  };
}

export async function fetchSharedProductionPlan(
  token: string,
): Promise<SharedPlanView | null> {
  const { data, error } = await supabase.rpc("fetch_shared_production_plan", {
    p_token: token,
  });
  if (error) throw error;
  if (!data) return null;

  const payload = data as {
    plan: ProductionPlanRow | null;
    client: SharedClient;
    manager: { id?: string; member_name?: string } | null;
    shoot_incharge: { id?: string; member_name?: string } | null;
    items: ProductionPlanContent[] | null;
  };
  if (!payload.plan) return null;

  const plan = mapProductionPlanRow({
    ...payload.plan,
    clients: payload.client?.id
      ? { id: payload.client.id, client_name: payload.client.client_name ?? "—" }
      : null,
    manager: payload.manager?.id
      ? { id: payload.manager.id, member_name: payload.manager.member_name ?? "—" }
      : null,
    shoot_incharge: payload.shoot_incharge?.id
      ? {
          id: payload.shoot_incharge.id,
          member_name: payload.shoot_incharge.member_name ?? "—",
        }
      : null,
  });

  return {
    plan,
    contents: payload.items ?? [],
  };
}
