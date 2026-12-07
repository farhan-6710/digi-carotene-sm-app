import type { CreateSubtaskInput, UpdateSubtaskInput } from "@/features/tasks-management/types/taskInputs";
import type { Subtask } from "@/features/tasks-management/types/types";
import type { SubtaskRow } from "@/features/tasks-management/types/taskRows";
import { mapSubtaskRow } from "@/features/tasks-management/utils/subtaskDb";
import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";
import {
  resolveSubtaskCreator,
  SUBTASK_ASSIGNEE_REQUIRED_MESSAGE,
  syncSubtaskAssigneeColumns,
  toSubtaskUpdateColumns,
} from "@/services/tasks/subtaskColumns";
import { buildAssigneeRows } from "@/services/tasks/taskColumns";

const selectSubtasks = () => supabase.from(DB.SUBTASKS.TABLE).select(DB.SUBTASKS.SELECT);

export async function getSubtaskById(id: string): Promise<Subtask> {
  const { data, error } = await selectSubtasks().eq("id", id).single();
  if (error) throw error;
  return mapSubtaskRow(data as SubtaskRow);
}

async function replaceSubtaskAssignees(
  subtaskId: string,
  teamMemberIds: string[],
  clientIds: string[],
): Promise<void> {
  const { error: deleteError } = await supabase
    .from(DB.SUBTASK_ASSIGNEES.TABLE)
    .delete()
    .eq("subtask_id", subtaskId);

  if (deleteError) throw deleteError;

  const rows = buildAssigneeRows("subtask_id", subtaskId, teamMemberIds, clientIds);
  if (rows.length === 0) return;

  const { error: insertError } = await supabase.from(DB.SUBTASK_ASSIGNEES.TABLE).insert(rows);
  if (insertError) throw insertError;
}

export async function fetchSubtasksForTask(parentTaskId: string): Promise<Subtask[]> {
  const { data, error } = await selectSubtasks()
    .eq("parent_task_id", parentTaskId)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return (data ?? []).map((row) => mapSubtaskRow(row as SubtaskRow));
}

export async function createSubtask(
  input: CreateSubtaskInput,
  creator: { teamMemberId?: string | null; clientId?: string | null },
): Promise<Subtask> {
  const createdBy = resolveSubtaskCreator(creator);
  const teamMemberIds = input.assigneeTeamMemberIds ?? [];
  const clientIds = input.assigneeClientIds ?? [];
  if (teamMemberIds.length === 0 && clientIds.length === 0) {
    throw new Error(SUBTASK_ASSIGNEE_REQUIRED_MESSAGE);
  }

  const { data, error } = await supabase
    .from(DB.SUBTASKS.TABLE)
    .insert({
      parent_task_id: input.parentTaskId,
      title: input.title.trim(),
      description: input.description.trim(),
      ...createdBy,
      ...syncSubtaskAssigneeColumns(teamMemberIds, clientIds),
      priority: input.priority,
      eta_date: input.etaDate,
      eta_time: input.etaTime,
      status: "pending",
    })
    .select("id")
    .single();

  if (error) throw error;
  await replaceSubtaskAssignees(data.id, teamMemberIds, clientIds);
  return getSubtaskById(data.id);
}

export async function updateSubtask(id: string, input: UpdateSubtaskInput): Promise<Subtask> {
  const patch = toSubtaskUpdateColumns(input);

  if (input.assigneeTeamMemberIds !== undefined || input.assigneeClientIds !== undefined) {
    await replaceSubtaskAssignees(id, input.assigneeTeamMemberIds ?? [], input.assigneeClientIds ?? []);
  }

  if (Object.keys(patch).length > 0) {
    const { error } = await supabase.from(DB.SUBTASKS.TABLE).update(patch).eq("id", id);
    if (error) throw error;
  }

  return getSubtaskById(id);
}

export async function deleteSubtask(id: string): Promise<void> {
  const { error } = await supabase.from(DB.SUBTASKS.TABLE).delete().eq("id", id);
  if (error) throw error;
}
