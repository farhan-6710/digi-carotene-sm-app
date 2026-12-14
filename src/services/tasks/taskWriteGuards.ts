const STALE_TASK_MESSAGE = "Someone else updated this. Reload the page and try again.";
const DELETE_DENIED_MESSAGE = "You can delete only tasks you raised that are still To do.";

/** A versioned update that matched no row means the record moved on, or access is missing. */
export function assertTaskUpdated(rows: unknown[] | null): void {
  if (!rows?.length) throw new Error(STALE_TASK_MESSAGE);
}

/** The database silently skips rows the person may not delete. */
export function assertTasksDeleted(rows: unknown[] | null, expected: number): void {
  if ((rows?.length ?? 0) < expected) throw new Error(DELETE_DENIED_MESSAGE);
}
