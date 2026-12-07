import type {
  CreateProjectInput,
  ProjectListItem,
  ProjectSocials,
} from "@/features/sm-projects/types/types";

export type ProjectRow = {
  id: string;
  project_name: string;
  client_id: string;
  socials: ProjectSocials | null;
  manager_id: string;
  start_date: string | null;
  eta_date: string | null;
  is_active: boolean;
  committed_single_posts: number | null;
  committed_carousels: number | null;
  committed_reels: number | null;
  committed_stories: number | null;
  committed_videos: number | null;
  created_at: string;
  updated_at: string;
  clients: ProjectListItem["clients"] | ProjectListItem["clients"][];
  team_members: ProjectListItem["team_members"] | ProjectListItem["team_members"][];
};

export function normalizeProjectRow(
  row: ProjectRow,
  teamMemberIds: string[],
): ProjectListItem {
  const client = Array.isArray(row.clients) ? row.clients[0] ?? null : row.clients;
  const manager = Array.isArray(row.team_members)
    ? row.team_members[0] ?? null
    : row.team_members;

  return {
    id: row.id,
    project_name: row.project_name,
    client_id: row.client_id,
    socials: row.socials,
    manager_id: row.manager_id,
    start_date: row.start_date,
    eta_date: row.eta_date,
    is_active: row.is_active ?? true,
    committed_single_posts: row.committed_single_posts ?? 0,
    committed_carousels: row.committed_carousels ?? 0,
    committed_reels: row.committed_reels ?? 0,
    committed_stories: row.committed_stories ?? 0,
    committed_videos: row.committed_videos ?? 0,
    created_at: row.created_at,
    updated_at: row.updated_at,
    clients: client,
    team_members: manager,
    team_member_ids: teamMemberIds,
  };
}

/** Columns written on both create and update. */
export function toProjectColumns(input: CreateProjectInput) {
  return {
    project_name: input.projectName,
    client_id: input.clientId,
    manager_id: input.managerId,
    socials: input.socials || {},
    start_date: input.startDate || null,
    eta_date: input.etaDate || null,
    committed_single_posts: input.committedSinglePosts ?? 0,
    committed_carousels: input.committedCarousels ?? 0,
    committed_reels: input.committedReels ?? 0,
    committed_stories: input.committedStories ?? 0,
    committed_videos: input.committedVideos ?? 0,
  };
}
