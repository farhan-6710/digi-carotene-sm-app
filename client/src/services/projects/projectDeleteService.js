import {
  DEV_PROJECT_TABLES,
  OTHER_PROJECT_TABLES,
  SM_PROJECT_TABLES,
} from "@/services/db/projectTables";
import { supabase } from "@/services/supabaseClient";

async function deleteProjectRow(tables, projectId) {
  const { error } = await supabase.from(tables.projects).delete().eq("id", projectId);
  if (error) throw error;
}

/** Deletes one by one so the first failure stops the batch (same as before). */
async function deleteEach(ids, deleteOne) {
  const unique = [...new Set(ids.filter(Boolean))];
  for (const id of unique) {
    await deleteOne(id);
  }
}

export async function deleteProject(projectId) {
  const { error } = await supabase
    .from(SM_PROJECT_TABLES.projects)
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

export const deleteProjectsByIds = (ids) => deleteEach(ids, deleteProject);

export const deleteDevProject = (projectId) =>
  deleteProjectRow(DEV_PROJECT_TABLES, projectId);
export const deleteDevProjectsByIds = (ids) => deleteEach(ids, deleteDevProject);

export const deleteOtherProject = (projectId) =>
  deleteProjectRow(OTHER_PROJECT_TABLES, projectId);
export const deleteOtherProjectsByIds = (ids) => deleteEach(ids, deleteOtherProject);
