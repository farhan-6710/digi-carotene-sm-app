import { DB } from "@/services/db";
import { DEV_PROJECT_TABLES } from "@/services/db/projectTables";
import {
  normalizeDevProjectRow,
  toDevProjectColumns,
  type DevProjectRow,
} from "@/services/projects/devProjectMappers";
import {
  endAllProjectSeats,
  fetchActiveSeatMemberIds,
  fetchAssignedProjectIdsFor,
  syncProjectSeats,
} from "@/services/projects/projectSeatsService";
import { supabase } from "@/services/supabaseClient";
import { withAdminTeamMemberIds } from "@/services/team/teamMembersService";
import type {
  CreateDevProjectInput,
  DevProjectListItem,
  UpdateDevProjectInput,
} from "@/features/dev-projects/types/types";
import type { TeamMemberRole } from "@/features/team-management/constants/teamMemberRoles";
import { seesAllProjects } from "@/shared/utils/rbac";

const selectDevProjects = () =>
  supabase.from(DB.DEV_PROJECTS.TABLE).select(DB.DEV_PROJECTS.SELECT);

async function withSeats(data: unknown[] | null): Promise<DevProjectListItem[]> {
  const rows = (data ?? []) as DevProjectRow[];
  const teamMap = await fetchActiveSeatMemberIds(DEV_PROJECT_TABLES, rows.map((r) => r.id));
  return rows.map((row) => normalizeDevProjectRow(row, teamMap.get(row.id) ?? []));
}

async function fetchDevProjects(): Promise<DevProjectListItem[]> {
  const { data, error } = await selectDevProjects().order("updated_at", { ascending: false });
  if (error) throw error;
  return withSeats(data);
}

export function fetchAssignedDevProjectIds(teamMemberId: string): Promise<string[]> {
  return fetchAssignedProjectIdsFor(DEV_PROJECT_TABLES, teamMemberId);
}

async function fetchDevProjectsByIds(projectIds: string[]): Promise<DevProjectListItem[]> {
  if (projectIds.length === 0) return [];
  const { data, error } = await selectDevProjects()
    .in("id", projectIds)
    .order("project_name", { ascending: true });
  if (error) throw error;
  return withSeats(data);
}

export async function fetchDevProjectsScoped(
  teamRole: TeamMemberRole | null,
  teamMemberId: string | null,
): Promise<DevProjectListItem[]> {
  if (seesAllProjects(teamRole)) return fetchDevProjects();
  if (!teamMemberId) return [];
  return fetchDevProjectsByIds(await fetchAssignedDevProjectIds(teamMemberId));
}

export async function fetchDevProjectsByClientId(clientId: string): Promise<DevProjectListItem[]> {
  const { data, error } = await selectDevProjects()
    .eq("client_id", clientId)
    .order("project_name", { ascending: true });
  if (error) throw error;
  return withSeats(data);
}

export async function fetchDevProjectById(projectId: string): Promise<DevProjectListItem | null> {
  const { data, error } = await selectDevProjects().eq("id", projectId).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const [project] = await withSeats([data]);
  return project;
}

export async function createDevProject(input: CreateDevProjectInput): Promise<DevProjectListItem> {
  const { data, error } = await supabase
    .from(DB.DEV_PROJECTS.TABLE)
    .insert(toDevProjectColumns(input))
    .select("id")
    .single();

  if (error) throw error;
  await syncProjectSeats(
    DEV_PROJECT_TABLES,
    data.id,
    input.managerId,
    await withAdminTeamMemberIds(input.teamMemberIds ?? []),
  );
  return (await fetchDevProjectById(data.id))!;
}

export async function updateDevProject(
  projectId: string,
  input: UpdateDevProjectInput,
): Promise<DevProjectListItem> {
  // Seats first: a manager who hands the project over loses the right to change them.
  // Inactive and completed projects keep no team seats, so skip the sync that would re-add them.
  if (input.status === "inactive" || input.status === "completed") {
    await endAllProjectSeats(DEV_PROJECT_TABLES, projectId);
  } else {
    await syncProjectSeats(
      DEV_PROJECT_TABLES,
      projectId,
      input.managerId,
      await withAdminTeamMemberIds(input.teamMemberIds ?? []),
    );
  }

  const { error } = await supabase
    .from(DB.DEV_PROJECTS.TABLE)
    .update(toDevProjectColumns(input))
    .eq("id", projectId);
  if (error) throw error;
  return (await fetchDevProjectById(projectId))!;
}
