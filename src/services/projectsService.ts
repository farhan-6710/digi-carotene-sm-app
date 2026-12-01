import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";
import type {
  ProjectListItem,
  ProjectSocials,
} from "@/features/projects-management/types/types";
import type { TeamMemberRole } from "@/features/team-management/constants/teamMemberRoles";
import { seesAllProjects } from "@/shared/utils/rbac";
import { withAdminTeamMemberIds } from "@/services/teamMembersService";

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

type ProjectRow = {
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

function normalizeProjectRow(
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

// Builds a map of project id -> active member ids for the given projects.
async function fetchActiveMemberIdsByProject(
  projectIds: string[],
): Promise<Map<string, string[]>> {
  const map = new Map<string, string[]>();
  if (projectIds.length === 0) {
    return map;
  }

  const { data, error } = await supabase
    .from(DB.SM_PROJECT_TEAM_MEMBERS.TABLE)
    .select("project_id, member_id")
    .in("project_id", projectIds)
    .is("ended_at", null);

  if (error) {
    throw error;
  }

  for (const row of data ?? []) {
    const current = map.get(row.project_id) ?? [];
    current.push(row.member_id);
    map.set(row.project_id, current);
  }

  return map;
}

export async function fetchProjects(): Promise<ProjectListItem[]> {
  const { data, error } = await supabase
    .from(DB.PROJECTS.TABLE)
    .select(DB.PROJECTS.SELECT)
    .order("project_name", { ascending: true });

  if (error) {
    throw error;
  }

  const rows = (data ?? []) as unknown as ProjectRow[];
  const teamMap = await fetchActiveMemberIdsByProject(rows.map((row) => row.id));

  return rows.map((row) => normalizeProjectRow(row, teamMap.get(row.id) ?? []));
}

/** Project ids where the member is manager or an active team assignee. */
export async function fetchAssignedProjectIds(
  teamMemberId: string,
): Promise<string[]> {
  const [managedResult, assignedResult] = await Promise.all([
    supabase
      .from(DB.PROJECTS.TABLE)
      .select("id")
      .eq("manager_id", teamMemberId),
    supabase
      .from(DB.SM_PROJECT_TEAM_MEMBERS.TABLE)
      .select("project_id")
      .eq("member_id", teamMemberId)
      .is("ended_at", null),
  ]);

  if (managedResult.error) {
    throw managedResult.error;
  }
  if (assignedResult.error) {
    throw assignedResult.error;
  }

  const ids = new Set<string>();
  for (const row of managedResult.data ?? []) {
    ids.add(row.id);
  }
  for (const row of assignedResult.data ?? []) {
    ids.add(row.project_id);
  }
  return [...ids];
}

async function fetchProjectsByIds(
  projectIds: string[],
): Promise<ProjectListItem[]> {
  if (projectIds.length === 0) {
    return [];
  }

  const { data, error } = await supabase
    .from(DB.PROJECTS.TABLE)
    .select(DB.PROJECTS.SELECT)
    .in("id", projectIds)
    .order("project_name", { ascending: true });

  if (error) {
    throw error;
  }

  const rows = (data ?? []) as unknown as ProjectRow[];
  const teamMap = await fetchActiveMemberIdsByProject(rows.map((row) => row.id));

  return rows.map((row) => normalizeProjectRow(row, teamMap.get(row.id) ?? []));
}

/**
 * Projects visible to the current team user.
 * Scope comes from ROLE_ACCESS.seeAllProjects in rbac.ts.
 * Returns `null` = agency-wide; string[] = only those ids (may be empty).
 */
export async function resolveScopedProjectIds(
  teamRole: TeamMemberRole | null,
  teamMemberId: string | null,
): Promise<string[] | null> {
  // Admin (seeAllProjects) → unfiltered. Everyone else → assigned only.
  if (seesAllProjects(teamRole)) {
    return null;
  }
  if (!teamMemberId) {
    return [];
  }
  return fetchAssignedProjectIds(teamMemberId);
}

export async function fetchProjectsScoped(
  teamRole: TeamMemberRole | null,
  teamMemberId: string | null,
): Promise<ProjectListItem[]> {
  const scopedIds = await resolveScopedProjectIds(teamRole, teamMemberId);
  if (scopedIds === null) {
    return fetchProjects();
  }
  return fetchProjectsByIds(scopedIds);
}

export async function fetchProjectsByClientId(
  clientId: string,
): Promise<ProjectListItem[]> {
  const { data, error } = await supabase
    .from(DB.PROJECTS.TABLE)
    .select(DB.PROJECTS.SELECT)
    .eq("client_id", clientId)
    .order("project_name", { ascending: true });

  if (error) {
    throw error;
  }

  const rows = (data ?? []) as unknown as ProjectRow[];
  const teamMap = await fetchActiveMemberIdsByProject(rows.map((row) => row.id));

  return rows.map((row) => normalizeProjectRow(row, teamMap.get(row.id) ?? []));
}

export async function fetchProjectById(
  projectId: string,
): Promise<ProjectListItem | null> {
  const { data, error } = await supabase
    .from(DB.PROJECTS.TABLE)
    .select(DB.PROJECTS.SELECT)
    .eq("id", projectId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!data) {
    return null;
  }

  const teamMap = await fetchActiveMemberIdsByProject([projectId]);
  return normalizeProjectRow(data as unknown as ProjectRow, teamMap.get(projectId) ?? []);
}

// Adds, removes, or reactivates sm_project_team_members rows to match the desired list.
async function syncSmProjectTeamMembers(
  projectId: string,
  managerId: string,
  teamMemberIds: string[],
): Promise<void> {
  const desiredIds = [...new Set(teamMemberIds)].filter(
    (memberId) => memberId && memberId !== managerId,
  );

  const { data: existingRows, error } = await supabase
    .from(DB.SM_PROJECT_TEAM_MEMBERS.TABLE)
    .select("id, member_id, ended_at")
    .eq("project_id", projectId);

  if (error) {
    throw error;
  }

  const rows = existingRows ?? [];
  const activeRows = rows.filter((row) => row.ended_at === null);
  const activeIds = new Set(activeRows.map((row) => row.member_id));
  const desiredSet = new Set(desiredIds);

  // End assignments that are no longer wanted.
  for (const row of activeRows) {
    if (!desiredSet.has(row.member_id)) {
      await supabase
        .from(DB.SM_PROJECT_TEAM_MEMBERS.TABLE)
        .update({ ended_at: new Date().toISOString() })
        .eq("id", row.id);
    }
  }

  // Add or reactivate the wanted members.
  for (const memberId of desiredIds) {
    if (activeIds.has(memberId)) {
      continue;
    }

    const endedRow = rows.find(
      (row) => row.member_id === memberId && row.ended_at !== null,
    );

    if (endedRow) {
      await supabase
        .from(DB.SM_PROJECT_TEAM_MEMBERS.TABLE)
        .update({ ended_at: null, started_at: new Date().toISOString() })
        .eq("id", endedRow.id);
    } else {
      await supabase
        .from(DB.SM_PROJECT_TEAM_MEMBERS.TABLE)
        .insert({ project_id: projectId, member_id: memberId });
    }
  }
}

export async function createProject(
  input: CreateProjectInput,
): Promise<ProjectListItem> {
  const { data, error } = await supabase
    .from(DB.PROJECTS.TABLE)
    .insert({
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
    })
    .select("id")
    .single();

  if (error) {
    throw error;
  }

  await syncSmProjectTeamMembers(
    data.id,
    input.managerId,
    await withAdminTeamMemberIds(input.teamMemberIds ?? []),
  );

  return (await fetchProjectById(data.id))!;
}

export async function updateProject(
  projectId: string,
  input: UpdateProjectInput,
): Promise<ProjectListItem> {
  const { error } = await supabase
    .from(DB.PROJECTS.TABLE)
    .update({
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
      ...(input.isActive !== undefined ? { is_active: input.isActive } : {}),
    })
    .eq("id", projectId);

  if (error) {
    throw error;
  }

  // Inactive projects keep no team seats, so skip the sync that would re-add them.
  if (input.isActive === false) {
    const { error: endError } = await supabase
      .from(DB.SM_PROJECT_TEAM_MEMBERS.TABLE)
      .update({ ended_at: new Date().toISOString() })
      .eq("project_id", projectId)
      .is("ended_at", null);
    if (endError) {
      throw endError;
    }
  } else {
    await syncSmProjectTeamMembers(
      projectId,
      input.managerId,
      await withAdminTeamMemberIds(input.teamMemberIds ?? []),
    );
  }

  return (await fetchProjectById(projectId))!;
}

/** Socials-only update — used by SM executives (no team sync / other fields). */
export async function updateProjectSocials(
  projectId: string,
  socials: ProjectSocials | null,
): Promise<ProjectListItem> {
  const { error } = await supabase
    .from(DB.PROJECTS.TABLE)
    .update({ socials: socials || {} })
    .eq("id", projectId);

  if (error) {
    throw error;
  }

  return (await fetchProjectById(projectId))!;
}

export async function deleteProject(projectId: string): Promise<void> {
  const { error } = await supabase
    .from(DB.PROJECTS.TABLE)
    .delete()
    .eq("id", projectId);

  if (error) {
    if (error.code === "23503") {
      throw new Error(
        "This project has scheduled posts. Remove or reassign those posts first.",
      );
    }
    throw new Error(error.message ?? "Failed to delete project.");
  }
}

export async function deleteProjectsByIds(ids: string[]): Promise<void> {
  const unique = [...new Set(ids.filter(Boolean))];
  if (unique.length === 0) return;
  for (const id of unique) {
    await deleteProject(id);
  }
}
