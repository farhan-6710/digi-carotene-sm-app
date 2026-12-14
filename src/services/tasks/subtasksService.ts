import type { CreateSubtaskInput, UpdateSubtaskInput } from "@/features/tasks-management/types/taskInputs";
import type { Subtask } from "@/features/tasks-management/types/types";
import type { SubtaskRow } from "@/features/tasks-management/types/taskRows";
import { mapSubtaskRow } from "@/features/tasks-management/utils/subtaskDb";
import { toTaskDueColumns } from "@/features/tasks-management/utils/taskDueUtils";
import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";
import {
  resolveSubtaskCreator,
  SUBTASK_ASSIGNEE_REQUIRED_MESSAGE,
  syncSubtaskAssigneeColumns,
  toSubtaskUpdateColumns,
} from "@/services/tasks/subtaskColumns";
import { replaceTaskAssignees } from "@/services/tasks/taskLinksService";
import { assertTasksDeleted, assertTaskUpdated } from "@/services/tasks/taskWriteGuards";

const selectSubtasks = () =>
  supabase.from(DB.SUBTASKS.TABLE).select(DB.SUBTASKS.SELECT).not("parent_id", "is", null);

export async function getSubtaskById(id: string): Promise<Subtask> {
  const { data, error } = await selectSubtasks().eq("id", id).single();
  if (error) throw error;
  return mapSubtaskRow(data as SubtaskRow);
}

export async function fetchSubtasksForTask(parentTaskId: string): Promise<Subtask[]> {
  const { data, error } = await selectSubtasks()
    .eq("parent_id", parentTaskId)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return (data ?? []).map((row) => mapSubtaskRow(row as SubtaskRow));
}

export async function createSubtask(
  input: CreateSubtaskInput,
  creator: { teamMemberId?: string | null },
): Promise<Subtask> {
  const createdBy = resolveSubtaskCreator(creator);
  const teamMemberIds = input.assigneeTeamMemberIds ?? [];
  if (teamMemberIds.length === 0) throw new Error(SUBTASK_ASSIGNEE_REQUIRED_MESSAGE);

  // The project columns are copied from the parent by a database trigger.
  const { data, error } = await supabase
    .from(DB.SUBTASKS.TABLE)
    .insert({
      parent_id: input.parentTaskId,
      title: input.title.trim(),
      description: input.description.trim() || null,
      ...createdBy,
      ...syncSubtaskAssigneeColumns(teamMemberIds),
      priority: input.priority,
      ...toTaskDueColumns(input.etaDate, input.etaTime),
      status: "todo",
    })
    .select("id")
    .single();

  if (error) throw error;
  await replaceTaskAssignees(data.id, teamMemberIds, []);
  return getSubtaskById(data.id);
}

export async function updateSubtask(id: string, input: UpdateSubtaskInput): Promise<Subtask> {
  const patch = toSubtaskUpdateColumns(input);

  if (Object.keys(patch).length > 0) {
    let query = supabase.from(DB.SUBTASKS.TABLE).update(patch).eq("id", id);
    if (input.version !== undefined) query = query.eq("version", input.version);
    const { data, error } = await query.select("id");
    if (error) throw error;
    assertTaskUpdated(data);
  }

  if (input.assigneeTeamMemberIds !== undefined) {
    await replaceTaskAssignees(id, input.assigneeTeamMemberIds, []);
  }

  return getSubtaskById(id);
}

export async function deleteSubtask(id: string): Promise<void> {
  const { data, error } = await supabase
    .from(DB.SUBTASKS.TABLE)
    .delete()
    .eq("id", id)
    .not("parent_id", "is", null)
    .select("id");
  if (error) throw error;
  assertTasksDeleted(data, 1);
}
