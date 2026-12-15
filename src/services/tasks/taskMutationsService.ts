import type { CreateTaskInput, UpdateTaskInput } from "@/features/tasks-management/types/taskInputs";
import type { Task } from "@/features/tasks-management/types/types";
import type { TaskRow } from "@/features/tasks-management/types/taskRows";
import { mapTaskRow } from "@/features/tasks-management/utils/taskDb";
import { toTaskDueColumns } from "@/features/tasks-management/utils/taskDueUtils";
import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";
import {
  resolveTaskProjectIds,
  syncAssigneeColumns,
  TASK_ASSIGNEE_REQUIRED_MESSAGE,
  toTaskUpdateColumns,
  withoutAssignees,
} from "@/services/tasks/taskColumns";
import {
  fetchTaskAssigneeTeamMemberIds,
  replaceTaskAssignees,
  replaceTaskFollowers,
} from "@/services/tasks/taskLinksService";
import { notifyTaskCreated } from "@/services/tasks/taskNotifyService";
import { assertTasksDeleted, assertTaskUpdated } from "@/services/tasks/taskWriteGuards";

async function fetchFullTask(taskId: string): Promise<Task> {
  const { data, error } = await supabase
    .from(DB.TASKS.TABLE)
    .select(DB.TASKS.SELECT)
    .eq("id", taskId)
    .single();

  if (error) throw error;
  return mapTaskRow(data as TaskRow);
}

export async function createTask(input: CreateTaskInput, createdByTeamMemberId: string): Promise<Task> {
  const teamMemberIds = input.assigneeTeamMemberIds ?? [];
  const clientIds = input.assigneeClientIds ?? [];
  if (teamMemberIds.length === 0 && clientIds.length === 0) {
    throw new Error(TASK_ASSIGNEE_REQUIRED_MESSAGE);
  }

  const sync = syncAssigneeColumns(teamMemberIds, clientIds);
  const projectIds = resolveTaskProjectIds(input);

  const { data, error } = await supabase
    .from(DB.TASKS.TABLE)
    .insert({
      ...projectIds,
      client_id: sync.client_id,
      title: input.title.trim(),
      description: input.description?.trim() || null,
      created_by_team_member_id: createdByTeamMemberId,
      assigned_to_team_member_id: sync.assigned_to_team_member_id,
      priority: input.priority,
      ...toTaskDueColumns(input.etaDate, input.etaTime),
      status: "todo",
      client_visible: input.clientVisible ?? false,
      ...(input.type ? { type: input.type } : {}),
    })
    .select("id")
    .single();

  if (error) throw error;

  await replaceTaskAssignees(data.id, teamMemberIds, clientIds);
  const followerIds = withoutAssignees(input.followerIds ?? [], teamMemberIds);
  await replaceTaskFollowers(data.id, followerIds);

  const task = await fetchFullTask(data.id);
  await notifyTaskCreated(task, followerIds);
  return task;
}

export async function updateTask(taskId: string, input: UpdateTaskInput): Promise<Task> {
  const cols = toTaskUpdateColumns(input);

  // The task row goes first, so a stale edit changes nothing.
  if (Object.keys(cols).length > 0) {
    let query = supabase.from(DB.TASKS.TABLE).update(cols).eq("id", taskId);
    if (input.version !== undefined) query = query.eq("version", input.version);
    const { data, error } = await query.select("id");
    if (error) throw error;
    assertTaskUpdated(data);
  }

  if (input.assigneeTeamMemberIds !== undefined || input.assigneeClientIds !== undefined) {
    await replaceTaskAssignees(taskId, input.assigneeTeamMemberIds ?? [], input.assigneeClientIds ?? []);
  }

  if (input.followerIds !== undefined) {
    const assigneeIds =
      input.assigneeTeamMemberIds ?? (await fetchTaskAssigneeTeamMemberIds(taskId));
    await replaceTaskFollowers(taskId, withoutAssignees(input.followerIds, assigneeIds));
  }

  return fetchFullTask(taskId);
}

export async function deleteTask(taskId: string): Promise<void> {
  const { data, error } = await supabase.from(DB.TASKS.TABLE).delete().eq("id", taskId).select("id");
  if (error) throw error;
  assertTasksDeleted(data, 1);
}

export async function deleteTasksByIds(ids: string[]): Promise<void> {
  const unique = [...new Set(ids.filter(Boolean))];
  if (unique.length === 0) return;

  const { data, error } = await supabase.from(DB.TASKS.TABLE).delete().in("id", unique).select("id");
  if (error) throw error;
  assertTasksDeleted(data, unique.length);
}
