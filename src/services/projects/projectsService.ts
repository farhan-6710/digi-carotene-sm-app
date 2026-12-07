import { DB } from "@/services/db";
import { SM_PROJECT_TABLES } from "@/services/db/projectTables";
import { normalizeProjectRow, type ProjectRow } from "@/services/projects/projectMappers";
import {
  fetchActiveSeatMemberIds,
  fetchAssignedProjectIdsFor,
} from "@/services/projects/projectSeatsService";
import { supabase } from "@/services/supabaseClient";
import type { ProjectListItem } from "@/features/sm-projects/types/types";
import type { TeamMemberRole } from "@/features/team-management/constants/teamMemberRoles";
import { seesAllProjects } from "@/shared/utils/rbac";

const selectProjects = () => supabase.from(DB.PROJECTS.TABLE).select(DB.PROJECTS.SELECT);

async function withSeats(data: unknown[] | null): Promise<ProjectListItem[]> {
  const rows = (data ?? []) as ProjectRow[];
  const teamMap = await fetchActiveSeatMemberIds(SM_PROJECT_TABLES, rows.map((row) => row.id));
  return rows.map((row) => normalizeProjectRow(row, teamMap.get(row.id) ?? []));
}

export async function fetchProjects(): Promise<ProjectListItem[]> {
  const { data, error } = await selectProjects().order("project_name", { ascending: true });
  if (error) throw error;
  return withSeats(data);
}

/** Project ids where the member is manager or an active team assignee. */
export function fetchAssignedProjectIds(teamMemberId: string): Promise<string[]> {
  return fetchAssignedProjectIdsFor(SM_PROJECT_TABLES, teamMemberId);
}

async function fetchProjectsByIds(projectIds: string[]): Promise<ProjectListItem[]> {
  if (projectIds.length === 0) return [];
  const { data, error } = await selectProjects()
    .in("id", projectIds)
    .order("project_name", { ascending: true });
  if (error) throw error;
  return withSeats(data);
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
  if (seesAllProjects(teamRole)) return null;
  if (!teamMemberId) return [];
  return fetchAssignedProjectIds(teamMemberId);
}

export async function fetchProjectsScoped(
  teamRole: TeamMemberRole | null,
  teamMemberId: string | null,
): Promise<ProjectListItem[]> {
  const scopedIds = await resolveScopedProjectIds(teamRole, teamMemberId);
  if (scopedIds === null) return fetchProjects();
  return fetchProjectsByIds(scopedIds);
}

export async function fetchProjectsByClientId(clientId: string): Promise<ProjectListItem[]> {
  const { data, error } = await selectProjects()
    .eq("client_id", clientId)
    .order("project_name", { ascending: true });
  if (error) throw error;
  return withSeats(data);
}

export async function fetchProjectById(projectId: string): Promise<ProjectListItem | null> {
  const { data, error } = await selectProjects().eq("id", projectId).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const [project] = await withSeats([data]);
  return project;
}
