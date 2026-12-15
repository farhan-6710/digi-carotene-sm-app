import type { CompletionOverride, OpenItems } from "@/features/tasks-management/types/transitions";

/** Marker the `task_transition` function puts in the error detail when open items stop a completion. */
export const OPEN_ITEMS_DETAIL = "open_items";

/** Reads which kinds of open item the database error names: "open_items blockers subtasks". */
export function parseOpenItems(detail: string | null | undefined): OpenItems | null {
  if (!detail?.startsWith(OPEN_ITEMS_DETAIL)) return null;
  return { blockers: detail.includes("blockers"), subtasks: detail.includes("subtasks") };
}

/**
 * Overrides this person may use. Mirrors `task_transition`:
 * "complete anyway" is for admins and managers and skips both kinds of open item;
 * "leave them open" is for admins and skips open subtasks only, never an open blocker.
 */
export function completionOverrides(open: OpenItems, viewer: { isAdmin: boolean; isAdminOrManager: boolean }): CompletionOverride[] {
  const options: CompletionOverride[] = [];
  if (viewer.isAdminOrManager) options.push("complete_anyway");
  if (viewer.isAdmin && open.subtasks && !open.blockers) options.push("leave_open");
  return options;
}
