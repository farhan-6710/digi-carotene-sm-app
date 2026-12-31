import { getOrganisationId } from "../organisation";
import { tellOrganisation } from "../tellOrganisation";

export const TASK_FILES_BUCKET = "task-files";

// Where the file of a row in dc_task_files is. The access rules of storage expect exactly this name
export const getFilePath = async (supabase, fileId) => `${await getOrganisationId(supabase)}/${fileId}`;

// Remove the files in storage whose row is gone, at most 1,000. Answers how many there were
async function removeSomeLeftoverFiles(supabase) {
  const { data: paths } = await supabase.rpc("dc_leftover_task_files").throwOnError();
  if (!paths.length) return 0;
  const { data: removed, error } = await supabase.storage.from(TASK_FILES_BUCKET).remove(paths);
  if (error) throw error;
  if (!removed.length) throw new Error("Storage removed none of them.");
  return paths.length;
}

// Remove all of them, for an organisation that is being deleted. Stops with an error when storage fails
export async function removeAllLeftoverFiles(supabase) {
  while (await removeSomeLeftoverFiles(supabase));
}

// Remove them after a delete. Nobody waits for it and nobody can open those files any more, so when it fails it is only
// logged: the next delete in the organisation tries them again
export async function removeLeftoverFiles({ supabase }) {
  try {
    await removeSomeLeftoverFiles(supabase);
  } catch (error) {
    console.error(`Deleted files are still in storage: ${error.message}`);
  }
}

// After a delete that takes tasks with it: tell everyone, and remove the files of those tasks
export function finishTaskDelete(locals) {
  tellOrganisation(locals, "tasks-changed");
  removeLeftoverFiles(locals);
}
