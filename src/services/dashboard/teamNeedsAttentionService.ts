import type { SubtaskRow, TaskRow } from "@/features/tasks-management/types/taskRows";
import type { Subtask, Task } from "@/features/tasks-management/types/types";
import { mapSubtaskRow } from "@/features/tasks-management/utils/subtaskDb";
import { mapTaskRow } from "@/features/tasks-management/utils/taskDb";
import type { TeamNeedsAttentionItem } from "@/features/team-dashboard/types/types";
import { toNeedsAttentionItems } from "@/features/team-dashboard/utils/needsAttentionUtils";
import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";
import { fetchAssignedTaskIdsForMember, fetchTaggedTaskIds } from "@/services/tasks/taskLinksService";
import { TASK_DIGEST_OPEN_STATUSES } from "@/shared/constants/taskDigestEmail";

const OPEN_STATUSES = [...TASK_DIGEST_OPEN_STATUSES];

const uniqueIds = (ids: string[]) => [...new Set(ids.filter(Boolean))];

async function fetchAssignedSubtaskIds(teamMemberId: string): Promise<string[]> {
  const { data, error } = await supabase
    .from(DB.SUBTASK_ASSIGNEES.TABLE)
    .select("subtask_id")
    .eq("team_member_id", teamMemberId);
  if (error) throw error;
  return uniqueIds((data ?? []).map((row) => row.subtask_id as string));
}

async function fetchOpenTasks(taskIds: string[]): Promise<Task[]> {
  if (taskIds.length === 0) return [];
  const { data, error } = await supabase
    .from(DB.TASKS.TABLE)
    .select(DB.TASKS.SELECT)
    .in("id", taskIds)
    .in("status", OPEN_STATUSES);
  if (error) throw error;
  return (data ?? []).map((row) => mapTaskRow(row as TaskRow));
}

async function fetchOpenSubtasks(subtaskIds: string[]): Promise<Subtask[]> {
  if (subtaskIds.length === 0) return [];
  const { data, error } = await supabase
    .from(DB.SUBTASKS.TABLE)
    .select(DB.SUBTASKS.SELECT)
    .in("id", subtaskIds)
    .in("status", OPEN_STATUSES);
  if (error) throw error;
  return (data ?? []).map((row) => mapSubtaskRow(row as SubtaskRow));
}

async function fetchExistingTaskIds(taskIds: string[]): Promise<Set<string>> {
  if (taskIds.length === 0) return new Set();
  const { data, error } = await supabase.from(DB.TASKS.TABLE).select("id").in("id", taskIds);
  if (error) throw error;
  return new Set((data ?? []).map((row) => row.id as string));
}

/** Open tasks the member is assigned or tagged on, plus their open subtasks, by priority. */
export async function fetchTeamNeedsAttentionItems(teamMemberId: string): Promise<TeamNeedsAttentionItem[]> {
  const [assignedIds, taggedIds, subtaskIds] = await Promise.all([
    fetchAssignedTaskIdsForMember(teamMemberId),
    fetchTaggedTaskIds(teamMemberId),
    fetchAssignedSubtaskIds(teamMemberId),
  ]);
  const [tasks, subtasks] = await Promise.all([
    fetchOpenTasks(uniqueIds([...assignedIds, ...taggedIds])),
    fetchOpenSubtasks(subtaskIds),
  ]);

  // Drop subtasks whose parent task no longer exists (deleted parent).
  const liveParentIds = await fetchExistingTaskIds(uniqueIds(subtasks.map((subtask) => subtask.parent_task_id)));
  const liveSubtasks = subtasks.filter((subtask) => liveParentIds.has(subtask.parent_task_id));

  return toNeedsAttentionItems(tasks, liveSubtasks);
}
