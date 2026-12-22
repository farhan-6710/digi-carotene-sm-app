import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";
import { pickRelation } from "@/utils/shared/pickRelation";

const table = () => supabase.from(DB.TASK_DEPENDENCIES.TABLE);

/** A link whose other task cannot be read (no access) is left out. */
function toLinks(rows) {
  return rows.flatMap((row) => {
    const other = pickRelation(row.other);
    return other ? [{ id: row.id, other }] : [];
  });
}

export async function fetchTaskDependencies(taskId) {
  const [blockedBy, blocking] = await Promise.all([
    table().select(DB.TASK_DEPENDENCIES.BLOCKED_BY).eq("task_id", taskId),
    table().select(DB.TASK_DEPENDENCIES.BLOCKING).eq("depends_on_id", taskId),
  ]);
  const failed = blockedBy.error ?? blocking.error;
  if (failed) throw new Error(failed.message);
  return {
    blockedBy: toLinks(blockedBy.data ?? []),
    blocking: toLinks(blocking.data ?? []),
  };
}

/** The database refuses duplicates, loops and people who may not edit; its message is shown as is. */
export async function addTaskDependency(taskId, dependsOnId) {
  const { error } = await supabase.rpc(DB.TASK_DEPENDENCIES.ADD_RPC, { p_task_id: taskId, p_depends_on_id: dependsOnId });
  if (error) throw new Error(error.message);
}

export async function removeTaskDependency(id) {
  const { error } = await table().delete().eq("id", id);
  if (error) throw new Error(error.message);
}
