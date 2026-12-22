import { BULK_DUE_END_OF_DAY } from "@/constants/tasks/taskBulk";
import { parseShiftDays } from "@/utils/tasks/taskBulk";
import { toTaskDueColumns } from "@/utils/tasks/taskDueUtils";
import { parseProjectKey } from "@/utils/projects/projectKindUtils";

export const EMPTY_PICK_STATE = {
  personId: "", assignMode: "replace", projectKey: "", dueMode: "set", date: "", shift: "",
};

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** The values of a bulk change for what the person picked, or null while something is missing. */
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
  return DATE_PATTERN.test(state.date) ? { ...toTaskDueColumns(state.date, BULK_DUE_END_OF_DAY) } : null;
}
