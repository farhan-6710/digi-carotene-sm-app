import type { TaskActionId } from "@/features/tasks-management/types/transitions";
import { supabase } from "@/services/supabaseClient";

/** Runs one lifecycle action. The database checks the role and rules and raises a readable error. */
export async function runTaskTransition(
  taskId: string,
  action: TaskActionId,
  input: { note?: string; reviewerId?: string } = {},
): Promise<void> {
  const { error } = await supabase.rpc("task_transition", {
    p_task_id: taskId,
    p_action: action,
    p_note: input.note?.trim() || null,
    p_reviewer_id: input.reviewerId || null,
  });
  if (error) throw new Error(error.message);
}
