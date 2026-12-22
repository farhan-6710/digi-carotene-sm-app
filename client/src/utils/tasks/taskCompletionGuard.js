/** Marker the `task_transition` function puts in the error detail when open items stop a completion. */
const OPEN_ITEMS_DETAIL = "open_items";

/** Reads which kinds of open item the database error names: "open_items blockers subtasks". */
export function parseOpenItems(detail) {
  if (!detail?.startsWith(OPEN_ITEMS_DETAIL)) return null;
  return { blockers: detail.includes("blockers"), subtasks: detail.includes("subtasks") };
}

/**
 * Overrides this person may use. Mirrors `task_transition`:
 * "complete anyway" is for admins and managers and skips both kinds of open item;
 * "leave them open" is for admins and skips open subtasks only, never an open blocker.
 */
export function completionOverrides(open, viewer) {
  const options = [];
  if (viewer.isAdminOrManager) options.push("complete_anyway");
  if (viewer.isAdmin && open.subtasks && !open.blockers) options.push("leave_open");
  return options;
}
