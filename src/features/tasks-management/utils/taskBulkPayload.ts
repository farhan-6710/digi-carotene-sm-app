import { BULK_DUE_END_OF_DAY } from "@/features/tasks-management/constants/taskBulk";
import type { TaskBulkPickKind, TaskBulkPickState } from "@/features/tasks-management/types/taskBulk";
import { parseShiftDays } from "@/features/tasks-management/utils/taskBulk";
import { toTaskDueColumns } from "@/features/tasks-management/utils/taskDueUtils";
import { parseProjectKey } from "@/features/sm-projects/utils/projectKindUtils";

export const EMPTY_PICK_STATE: TaskBulkPickState = {
  personId: "", assignMode: "replace", projectKey: "", dueMode: "set", date: "", shift: "",
};

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** The RPC payload for what the person picked, or null while it is incomplete. */
export function buildPickPayload(kind: TaskBulkPickKind, state: TaskBulkPickState): Record<string, unknown> | null {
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
  return DATE_PATTERN.test(state.date) ? { ...toTaskDueColumns(state.date, BULK_DUE_END_OF_DAY) } : null;
}
