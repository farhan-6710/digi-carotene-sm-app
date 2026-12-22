import { mapSubtaskRow } from "@/utils/tasks/subtaskDb";
import { mapTaskRow } from "@/utils/tasks/taskDb";
import { toNeedsAttentionItems } from "@/utils/dashboard/needsAttentionUtils";
import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";
import { fetchAssignedTaskIdsForMember, fetchFollowedTaskIds } from "@/services/tasks/taskLinksService";
import { TASK_DIGEST_OPEN_STATUSES } from "@/constants/dashboard/taskDigestEmail";

const OPEN_STATUSES = [...TASK_DIGEST_OPEN_STATUSES];

const uniqueIds = (ids) => [...new Set(ids.filter(Boolean))];

async function fetchOpenTasks(taskIds) {
  if (taskIds.length === 0) return [];
  const { data, error } = await supabase
    .from(DB.TASKS.TABLE)
    .select(DB.TASKS.SELECT)
    .is("parent_id", null)
    .in("id", taskIds)
    .in("status", OPEN_STATUSES);
  if (error) throw error;
  return (data ?? []).map((row) => mapTaskRow(row));
}

async function fetchOpenSubtasks(subtaskIds) {
  if (subtaskIds.length === 0) return [];
  const { data, error } = await supabase
    .from(DB.SUBTASKS.TABLE)
    .select(DB.SUBTASKS.SELECT)
    .not("parent_id", "is", null)
    .in("id", subtaskIds)
    .in("status", OPEN_STATUSES);
  if (error) throw error;
  return (data ?? []).map((row) => mapSubtaskRow(row));
}

/** Open tasks the member is assigned to or follows, plus their open subtasks, by priority. */
export async function fetchTeamNeedsAttentionItems(teamMemberId) {
  const [assignedIds, followedIds] = await Promise.all([
    fetchAssignedTaskIdsForMember(teamMemberId),
    fetchFollowedTaskIds(teamMemberId),
  ]);
  const [tasks, subtasks] = await Promise.all([
    fetchOpenTasks(uniqueIds([...assignedIds, ...followedIds])),
    fetchOpenSubtasks(assignedIds),
  ]);

  return toNeedsAttentionItems(tasks, subtasks);
}
