import type { TaskBulkResult, TaskBulkSnapshot, TaskBulkSummary, TaskBulkViewer } from "@/features/tasks-management/types/taskBulk";
import type { Task } from "@/features/tasks-management/types/types";
import type { TaskTransition } from "@/features/tasks-management/types/transitions";
import { availableTaskActions } from "@/features/tasks-management/utils/taskTransitions";

export const MAX_DUE_SHIFT_DAYS = 365;

/** Lifecycle actions valid for every selected task, in lifecycle order. */
export function commonStatusActions(tasks: Task[], viewer: TaskBulkViewer): TaskTransition[] {
  if (tasks.length === 0) return [];
  const lists = tasks.map((task) =>
    availableTaskActions(task, {
      teamMemberId: viewer.teamMemberId,
      isManager: viewer.isAdminOrManager || Boolean(viewer.teamMemberId && task.projects?.manager_id === viewer.teamMemberId),
    }),
  );
  return lists[0].filter((action) => lists.every((list) => list.some((item) => item.id === action.id)));
}

/** "+3", "-2" or "5" days → a whole number, or null when it is not a usable shift. */
export function parseShiftDays(text: string): number | null {
  if (!/^[+-]?\d{1,3}$/.test(text.trim())) return null;
  const days = Number(text.trim());
  return days === 0 || Math.abs(days) > MAX_DUE_SHIFT_DAYS ? null : days;
}

/** Old values of the tasks that changed, keyed for the `restore` action. */
export function buildUndoSnapshot(results: TaskBulkResult[]): TaskBulkSnapshot {
  const snapshot: TaskBulkSnapshot = {};
  for (const result of results) {
    if (result.ok && result.previous) snapshot[result.task_id] = result.previous;
  }
  return snapshot;
}

export function summarizeBulkResults(results: TaskBulkResult[]): TaskBulkSummary {
  return {
    done: results.filter((result) => result.ok).length,
    failed: results.filter((result) => !result.ok).map((result) => ({ id: result.task_id, error: result.error ?? "Failed" })),
  };
}

const MAX_LISTED_FAILURES = 3;

/** "7 done, 2 failed: DC-4 (not allowed), DC-9 (…)". */
export function bulkSummaryMessage(summary: TaskBulkSummary, keyById: Map<string, string>): string {
  if (summary.failed.length === 0) return `${summary.done} updated.`;
  const listed = summary.failed
    .slice(0, MAX_LISTED_FAILURES)
    .map((item) => `${keyById.get(item.id) ?? "Task"} (${item.error.replace(/\.$/, "")})`)
    .join(", ");
  const more = summary.failed.length > MAX_LISTED_FAILURES ? ` and ${summary.failed.length - MAX_LISTED_FAILURES} more` : "";
  return `${summary.done} done, ${summary.failed.length} failed: ${listed}${more}.`;
}
