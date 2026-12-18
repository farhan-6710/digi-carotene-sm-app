import type { TaskRow } from "@/features/tasks-management/types/taskRows";
import type { Task } from "@/features/tasks-management/types/types";
import { mapTaskRow } from "@/features/tasks-management/utils/taskDb";
import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";

/** Every task and subtask the signed-in person may see, newest change first. The database limits the rows. */
export async function fetchMyTasksWork(): Promise<Task[]> {
  const { data, error } = await supabase.from(DB.TASKS.TABLE).select(DB.TASKS.SELECT).order("updated_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((row) => mapTaskRow(row as TaskRow));
}
