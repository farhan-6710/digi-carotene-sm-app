import type { ChecklistItem } from "@/features/tasks-management/types/checklist";
import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";

const table = () => supabase.from(DB.TASK_CHECKLIST.TABLE);

export async function fetchChecklist(taskId: string): Promise<ChecklistItem[]> {
  const { data, error } = await table().select(DB.TASK_CHECKLIST.SELECT).eq("task_id", taskId).order("sort_order");
  if (error) throw new Error(error.message);
  return (data ?? []) as ChecklistItem[];
}

export async function addChecklistItem(input: {
  taskId: string;
  title: string;
  sortOrder: number;
  teamMemberId: string;
}): Promise<void> {
  const { error } = await table().insert({
    task_id: input.taskId,
    title: input.title.trim(),
    sort_order: input.sortOrder,
    created_by: input.teamMemberId,
  });
  if (error) throw new Error(error.message);
}

export async function setChecklistItemDone(id: string, isDone: boolean, teamMemberId: string): Promise<void> {
  const { error } = await table()
    .update({
      is_done: isDone,
      done_by: isDone ? teamMemberId : null,
      done_at: isDone ? new Date().toISOString() : null,
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
}

export async function renameChecklistItem(id: string, title: string): Promise<void> {
  const { error } = await table().update({ title: title.trim() }).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function reorderChecklistItem(id: string, sortOrder: number): Promise<void> {
  const { error } = await table().update({ sort_order: sortOrder }).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function deleteChecklistItem(id: string): Promise<void> {
  const { error } = await table().delete().eq("id", id);
  if (error) throw new Error(error.message);
}
