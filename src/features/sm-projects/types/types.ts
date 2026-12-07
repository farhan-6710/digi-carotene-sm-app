export type ProjectSocials = {
  facebook?: string;
  instagram?: string;
  linkedin?: string;
  youtube?: string;
  google?: string;
};

export type ProjectClient = {
  id: string;
  client_name: string;
};

export type ProjectManager = {
  id: string;
  member_name: string;
  team_role: string;
};

export type Project = {
  id: string;
  project_name: string;
  client_id: string;
  socials: ProjectSocials | null;
  manager_id: string;
  start_date: string | null;
  eta_date: string | null;
  is_active: boolean;
  committed_single_posts: number;
  committed_carousels: number;
  committed_reels: number;
  committed_stories: number;
  committed_videos: number;
  created_at: string;
  updated_at: string;
  clients?: ProjectClient | null;
  team_members?: ProjectManager | null;
};

export type ProjectListItem = Project & {
  clients: ProjectClient | null;
  team_members: ProjectManager | null;
  team_member_ids: string[];
};

export type ProjectTeamAssignment = {
  id: string;
  project_id: string;
  member_id: string;
  started_at: string;
  ended_at: string | null;
  created_at: string;
  updated_at: string;
  projects: {
    id: string;
    project_name: string;
    client_id: string;
    clients: ProjectClient | null;
  } | null;
};

export type ManagedProject = {
  id: string;
  project_name: string;
  client_id: string;
  manager_id: string;
  clients: ProjectClient | null;
};

export type CreateProjectInput = {
  projectName: string;
  clientId: string;
  managerId: string;
  socials?: ProjectSocials | null;
  teamMemberIds?: string[];
  startDate?: string | null;
  etaDate?: string | null;
  committedSinglePosts?: number;
  committedCarousels?: number;
  committedReels?: number;
  committedStories?: number;
  committedVideos?: number;
};

export type UpdateProjectInput = CreateProjectInput & {
  isActive?: boolean;
};

/** The three project kinds that share one seat model. */
export type ProjectKind = "sm" | "dev" | "other";
