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

async function fetchBlockersForTasks(taskIds) {
  const { data, error } = await table().select(DB.TASK_DEPENDENCIES.BLOCKERS_OF_MANY).in("task_id", taskIds);
  if (error) throw new Error(error.message);
  const byTask = new Map();
  for (const row of (data ?? [])) {
    const other = pickRelation(row.other);
    if (other && row.task_id) byTask.set(row.task_id, [...(byTask.get(row.task_id) ?? []), other]);
  }
  return byTask;
}

let pendingIds = new Set();
let pendingBatch = null;

/**
 * Blockers of one task. Calls made in the same moment (every visible row asks) share one query.
 */
export function fetchBlockersBatched(taskId) {
  pendingIds.add(taskId);
  pendingBatch ??= new Promise((resolve) => setTimeout(resolve, 0)).then(() => {
    const ids = [...pendingIds];
    pendingIds = new Set();
    pendingBatch = null;
    return fetchBlockersForTasks(ids);
  });
  return pendingBatch.then((byTask) => byTask.get(taskId) ?? []);
}
