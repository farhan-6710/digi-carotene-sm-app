import type { CompletionOverride, OpenItems, TaskActionId } from "@/features/tasks-management/types/transitions";
import { parseOpenItems } from "@/features/tasks-management/utils/taskCompletionGuard";
import { supabase } from "@/services/supabaseClient";

/** A completion the database refused because blockers or subtasks are open. */
export class OpenItemsError extends Error {
  open: OpenItems;

  constructor(message: string, open: OpenItems) {
    super(message);
    this.open = open;
  }
}

/** Runs one lifecycle action. The database checks the role and rules and raises a readable error. */
export async function runTaskTransition(
  taskId: string,
  action: TaskActionId,
  input: { note?: string; reviewerId?: string; override?: CompletionOverride } = {},
): Promise<void> {
  const { error } = await supabase.rpc("task_transition", {
    p_task_id: taskId,
    p_action: action,
    p_note: input.note?.trim() || null,
    p_reviewer_id: input.reviewerId || null,
    p_override: input.override ?? null,
  });
  if (!error) return;
  const open = parseOpenItems(error.details);
  throw open ? new OpenItemsError(error.message, open) : new Error(error.message);
}
