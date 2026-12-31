import { getOrganisationId } from "../organisation";
import { tellOrganisation } from "../tellOrganisation";

export const TASK_FILES_BUCKET = "task-files";

// Where the file of a row in dc_task_files is. The access rules of storage expect exactly this name
export const getFilePath = async (supabase, fileId) => `${await getOrganisationId(supabase)}/${fileId}`;

// Remove the files in storage whose row is gone. Nobody waits for it and nobody can open those files any more, so when it
// fails it is only logged: the next delete in the organisation tries them again. One call takes at most 1,000 files
export async function removeLeftoverFiles({ supabase }) {
  try {
    const { data: paths } = await supabase.rpc("dc_leftover_task_files").throwOnError();
    if (!paths.length) return;
    const { error } = await supabase.storage.from(TASK_FILES_BUCKET).remove(paths);
    if (error) throw error;
  } catch (error) {
    console.error(`Deleted files are still in storage: ${error.message}`);
  }
}

// After a delete that takes tasks with it: tell everyone, and remove the files of those tasks
export function finishTaskDelete(locals) {
  tellOrganisation(locals, "tasks-changed");
  removeLeftoverFiles(locals);
}
