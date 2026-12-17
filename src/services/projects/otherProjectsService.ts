import { DB } from "@/services/db";
import { OTHER_PROJECT_TABLES } from "@/services/db/projectTables";
import {
  normalizeOtherProjectRow,
  toOtherProjectColumns,
  type OtherProjectRow,
} from "@/services/projects/otherProjectMappers";
import {
  endAllProjectSeats,
  fetchActiveSeatMemberIds,
  fetchAssignedProjectIdsFor,
  syncProjectSeats,
} from "@/services/projects/projectSeatsService";
import { supabase } from "@/services/supabaseClient";
import { withAdminTeamMemberIds } from "@/services/team/teamMembersService";
import type {
  CreateOtherProjectInput,
  OtherProjectListItem,
  UpdateOtherProjectInput,
} from "@/features/other-projects/types/types";
import type { TeamMemberRole } from "@/features/team-management/constants/teamMemberRoles";
import { seesAllProjects } from "@/shared/utils/rbac";

const selectOtherProjects = () =>
  supabase.from(DB.OTHER_PROJECTS.TABLE).select(DB.OTHER_PROJECTS.SELECT);

async function withSeats(data: unknown[] | null): Promise<OtherProjectListItem[]> {
  const rows = (data ?? []) as OtherProjectRow[];
  const teamMap = await fetchActiveSeatMemberIds(OTHER_PROJECT_TABLES, rows.map((r) => r.id));
  return rows.map((row) => normalizeOtherProjectRow(row, teamMap.get(row.id) ?? []));
}

async function fetchOtherProjects(): Promise<OtherProjectListItem[]> {
  const { data, error } = await selectOtherProjects().order("updated_at", { ascending: false });
  if (error) throw error;
  return withSeats(data);
}

export function fetchAssignedOtherProjectIds(teamMemberId: string): Promise<string[]> {
  return fetchAssignedProjectIdsFor(OTHER_PROJECT_TABLES, teamMemberId);
}

async function fetchOtherProjectsByIds(projectIds: string[]): Promise<OtherProjectListItem[]> {
  if (projectIds.length === 0) return [];
  const { data, error } = await selectOtherProjects()
    .in("id", projectIds)
    .order("project_name", { ascending: true });
  if (error) throw error;
  return withSeats(data);
}

export async function fetchOtherProjectsScoped(
  teamRole: TeamMemberRole | null,
  teamMemberId: string | null,
): Promise<OtherProjectListItem[]> {
  if (seesAllProjects(teamRole)) return fetchOtherProjects();
  if (!teamMemberId) return [];
  return fetchOtherProjectsByIds(await fetchAssignedOtherProjectIds(teamMemberId));
}

export async function fetchOtherProjectsByClientId(clientId: string): Promise<OtherProjectListItem[]> {
  const { data, error } = await selectOtherProjects()
    .eq("client_id", clientId)
    .order("project_name", { ascending: true });
  if (error) throw error;
  return withSeats(data);
}

export async function fetchOtherProjectById(projectId: string): Promise<OtherProjectListItem | null> {
  const { data, error } = await selectOtherProjects().eq("id", projectId).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const [project] = await withSeats([data]);
  return project;
}

export async function createOtherProject(input: CreateOtherProjectInput): Promise<OtherProjectListItem> {
  const { data, error } = await supabase
    .from(DB.OTHER_PROJECTS.TABLE)
    .insert(toOtherProjectColumns(input))
    .select("id")
    .single();

  if (error) throw error;
  await syncProjectSeats(
    OTHER_PROJECT_TABLES,
    data.id,
    input.managerId,
    await withAdminTeamMemberIds(input.teamMemberIds ?? []),
  );
  return (await fetchOtherProjectById(data.id))!;
}

export async function updateOtherProject(
  projectId: string,
  input: UpdateOtherProjectInput,
): Promise<OtherProjectListItem> {
  // Seats first: a manager who hands the project over loses the right to change them.
  // Inactive projects keep no team seats, so skip the sync that would re-add them.
  if (input.isActive === false) {
    await endAllProjectSeats(OTHER_PROJECT_TABLES, projectId);
  } else {
    await syncProjectSeats(
      OTHER_PROJECT_TABLES,
      projectId,
      input.managerId,
      await withAdminTeamMemberIds(input.teamMemberIds ?? []),
    );
  }

  const { error } = await supabase
    .from(DB.OTHER_PROJECTS.TABLE)
    .update({
      ...toOtherProjectColumns(input),
      ...(typeof input.isActive === "boolean" ? { is_active: input.isActive } : {}),
    })
    .eq("id", projectId);
  if (error) throw error;
  return (await fetchOtherProjectById(projectId))!;
}
