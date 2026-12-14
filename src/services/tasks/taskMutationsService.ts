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
  replaceTaskTags,
} from "@/services/tasks/taskLinksService";
import { notifyTaskCreated } from "@/services/tasks/taskNotifyService";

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
      dependency_client_id: input.dependencyClientId?.trim() || null,
      title: input.title.trim(),
      description: input.description?.trim() || null,
      created_by_team_member_id: createdByTeamMemberId,
      assigned_to_team_member_id: sync.assigned_to_team_member_id,
      priority: input.priority,
      ...toTaskDueColumns(input.etaDate, input.etaTime),
      status: "todo",
    })
    .select("id")
    .single();

  if (error) throw error;

  await replaceTaskAssignees(data.id, teamMemberIds, clientIds);
  const taggedIds = withoutAssignees(input.taggedTeamMemberIds ?? [], teamMemberIds);
  await replaceTaskTags(data.id, taggedIds);

  const task = await fetchFullTask(data.id);
  await notifyTaskCreated(task, taggedIds);
  return task;
}

export async function updateTask(taskId: string, input: UpdateTaskInput): Promise<Task> {
  const cols = toTaskUpdateColumns(input);

  if (input.assigneeTeamMemberIds !== undefined || input.assigneeClientIds !== undefined) {
    await replaceTaskAssignees(taskId, input.assigneeTeamMemberIds ?? [], input.assigneeClientIds ?? []);
  }

  if (Object.keys(cols).length > 0) {
    const { error } = await supabase.from(DB.TASKS.TABLE).update(cols).eq("id", taskId);
    if (error) throw error;
  }

  if (input.taggedTeamMemberIds !== undefined) {
    const assigneeIds =
      input.assigneeTeamMemberIds ?? (await fetchTaskAssigneeTeamMemberIds(taskId));
    await replaceTaskTags(taskId, withoutAssignees(input.taggedTeamMemberIds, assigneeIds));
  }

  return fetchFullTask(taskId);
}

export async function deleteTask(taskId: string): Promise<void> {
  const { error } = await supabase.from(DB.TASKS.TABLE).delete().eq("id", taskId);
  if (error) throw error;
}

export async function deleteTasksByIds(ids: string[]): Promise<void> {
  const unique = [...new Set(ids.filter(Boolean))];
  if (unique.length === 0) return;

  const { error } = await supabase.from(DB.TASKS.TABLE).delete().in("id", unique);
  if (error) throw error;
}
