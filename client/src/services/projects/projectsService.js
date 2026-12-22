import { DB } from "@/services/db";
import { SM_PROJECT_TABLES } from "@/services/db/projectTables";
import { normalizeProjectRow, toProjectColumns } from "@/services/projects/projectMappers";
import { createProjectStore } from "@/services/projects/projectStoreService";
import { supabase } from "@/services/supabaseClient";
import { seesAllProjects } from "@/utils/shared/rbac";

const store = createProjectStore({
  tables: SM_PROJECT_TABLES,
  select: DB.PROJECTS.SELECT,
  toItem: normalizeProjectRow,
  listOrder: { column: "project_name", ascending: true },
});

export const fetchProjects = store.fetchAll;
export const fetchProjectsScoped = store.fetchScoped;
export const fetchProjectsByClientId = store.fetchByClientId;
export const fetchProjectById = store.fetchById;
export const fetchAssignedProjectIds = store.fetchAssignedIds;

/** Project ids the team user may see: `null` means all of them, an empty list means none. */
export async function resolveScopedProjectIds(teamRole, teamMemberId) {
  if (seesAllProjects(teamRole)) return null;
  return teamMemberId ? fetchAssignedProjectIds(teamMemberId) : [];
}

export const createProject = (input) => store.create(toProjectColumns(input), input);

export function updateProject(projectId, input) {
  const { isActive } = input;
  const columns = { ...toProjectColumns(input), ...(isActive !== undefined ? { is_active: isActive } : {}) };
  return store.update(projectId, columns, input, isActive === false);
}

/** The only change an SM executive may make to a project. */
export async function updateProjectSocials(projectId, socials) {
  const { error } = await supabase
    .from(DB.PROJECTS.TABLE)
    .update({ socials: socials || {} })
    .eq("id", projectId);
  if (error) throw error;
}
