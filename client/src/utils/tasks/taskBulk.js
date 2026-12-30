import { END_OF_DAY_TIME } from "@/constants/tasks/taskForm";
import { parseProjectKey } from "@/utils/projects/projectKindUtils";
import { toTaskDueColumns } from "@/utils/tasks/rescheduleUtils";
import { availableTaskActions } from "@/utils/tasks/taskStatusActions";

const MAX_DUE_SHIFT_DAYS = 365;
const MAX_LISTED_FAILURES = 3;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// Lifecycle actions valid for every selected task, in lifecycle order.
// viewer: { teamMemberId, managesTask }, from useTaskAccess
export function commonStatusActions(tasks, viewer) {
  if (tasks.length === 0) return [];
  const lists = tasks.map((task) =>
    availableTaskActions(task, {
      teamMemberId: viewer.teamMemberId,
      isManager: viewer.managesTask(task),
    }),
  );
  return lists[0].filter((action) => lists.every((list) => list.some((item) => item.id === action.id)));
}

// "+3", "-2" or "5" days → a whole number, or null when it is not a usable shift
export function parseShiftDays(text) {
  if (!/^[+-]?\d{1,3}$/.test(text.trim())) return null;
  const days = Number(text.trim());
  return days === 0 || Math.abs(days) > MAX_DUE_SHIFT_DAYS ? null : days;
}

// What the popup for a person, a project or a date starts with
export const EMPTY_PICK_STATE = {
  personId: "", assignMode: "replace", projectKey: "", dueMode: "set", date: "", shift: "",
};

// The values of a bulk change for what the person picked, or null while something is missing
export function toBulkValues(kind, state) {
  if (kind === "reviewer") return state.personId ? { reviewer_id: state.personId } : null;
  if (kind === "assignee") {
    return state.personId ? { team_member_id: state.personId, mode: state.assignMode } : null;
  }
  if (kind === "project") {
    const project = parseProjectKey(state.projectKey);
    return project ? { kind: project.kind, project_id: project.id } : null;
  }
  if (state.dueMode === "shift") {
    const days = parseShiftDays(state.shift);
    return days === null ? null : { shift_days: days };
  }
  return DATE_PATTERN.test(state.date) ? toTaskDueColumns(state.date, END_OF_DAY_TIME) : null;
}

// Old values of the tasks that changed, keyed for the `restore` action
export function buildUndoSnapshot(results) {
  const snapshot = {};
  for (const result of results) {
    if (result.ok && result.previous) snapshot[result.task_id] = result.previous;
  }
  return snapshot;
}

// How many tasks were changed, and which ones failed and why
export function summarizeBulkResults(results) {
  return {
    done: results.filter((result) => result.ok).length,
    failed: results.filter((result) => !result.ok).map((result) => ({ id: result.task_id, error: result.error ?? "Failed" })),
  };
}

// "7 done, 2 failed: DC-4 (not allowed), DC-9 (…)"
export function bulkSummaryMessage(summary, keyById) {
  if (summary.failed.length === 0) return `${summary.done} updated.`;
  const listed = summary.failed
    .slice(0, MAX_LISTED_FAILURES)
    .map((item) => `${keyById.get(item.id) ?? "Task"} (${item.error.replace(/\.$/, "")})`)
    .join(", ");
  const more = summary.failed.length > MAX_LISTED_FAILURES ? ` and ${summary.failed.length - MAX_LISTED_FAILURES} more` : "";
  return `${summary.done} done, ${summary.failed.length} failed: ${listed}${more}.`;
}
