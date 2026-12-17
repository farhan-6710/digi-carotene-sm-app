import { DB } from "@/services/db";
import { SM_PROJECT_TABLES } from "@/services/db/projectTables";
import { toProjectColumns } from "@/services/projects/projectMappers";
import { endAllProjectSeats, syncProjectSeats } from "@/services/projects/projectSeatsService";
import { fetchProjectById } from "@/services/projects/projectsService";
import { supabase } from "@/services/supabaseClient";
import { withAdminTeamMemberIds } from "@/services/team/teamMembersService";
import type {
  CreateProjectInput,
  ProjectListItem,
  ProjectSocials,
  UpdateProjectInput,
} from "@/features/sm-projects/types/types";

export async function createProject(input: CreateProjectInput): Promise<ProjectListItem> {
  const { data, error } = await supabase
    .from(DB.PROJECTS.TABLE)
    .insert(toProjectColumns(input))
    .select("id")
    .single();

  if (error) throw error;
  await syncProjectSeats(
    SM_PROJECT_TABLES,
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
  // Seats first: a manager who hands the project over loses the right to change them.
  // Inactive projects keep no team seats, so skip the sync that would re-add them.
  if (input.isActive === false) {
    await endAllProjectSeats(SM_PROJECT_TABLES, projectId);
  } else {
    await syncProjectSeats(
      SM_PROJECT_TABLES,
      projectId,
      input.managerId,
      await withAdminTeamMemberIds(input.teamMemberIds ?? []),
    );
  }

  const { error } = await supabase
    .from(DB.PROJECTS.TABLE)
    .update({
      ...toProjectColumns(input),
      ...(input.isActive !== undefined ? { is_active: input.isActive } : {}),
    })
    .eq("id", projectId);
  if (error) throw error;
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
  if (error) throw error;
  return (await fetchProjectById(projectId))!;
}
