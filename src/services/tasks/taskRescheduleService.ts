import type { TaskDueColumns } from "@/features/tasks-management/utils/taskDueUtils";
import { supabase } from "@/services/supabaseClient";

/** The database checks access and requires a reason for an overdue task. */
export async function rescheduleTask(taskId: string, due: TaskDueColumns, reason?: string): Promise<void> {
  const { error } = await supabase.rpc("task_reschedule", {
    p_task_id: taskId,
    p_due_at: due.due_at,
    p_due_has_time: due.due_has_time,
    p_reason: reason?.trim() || null,
  });
  if (error) throw new Error(error.message);
}
