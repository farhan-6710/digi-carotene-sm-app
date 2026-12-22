import { TASK_ACTIVITY_FIELD_LABELS } from "@/features/tasks-management/constants/taskDrawer";
import { TASK_STATUS_LABELS } from "@/features/tasks-management/constants/taskStatuses";
import { fromTaskDueAt } from "@/features/tasks-management/utils/taskDueUtils";
import { pickRelation } from "@/shared/utils/pickRelation";

export function mapTaskActivityRow(row) {
  return { ...row, actor: pickRelation(row.actor)?.member_name ?? null };
}

function valueLabel(field, value) {
  if (field === "status") return TASK_STATUS_LABELS[value] ?? value;
  if (field === "due_at") {
    const due = fromTaskDueAt(value);
    return `${due.eta_date} ${due.eta_time}`;
  }
  return value;
}

/** One sentence such as "Asha changed status from To do to In progress". */
export function describeTaskActivity(entry) {
  const who = entry.actor ?? "Someone";
  const field = TASK_ACTIVITY_FIELD_LABELS[entry.field ?? ""] ?? entry.field ?? "task";
  if (entry.field === "note" || entry.field === "reason") return `${who} added a ${field}: ${entry.new_value}`;
  // Reviewer values are ids, so they are not shown.
  if (entry.field === "reviewer_id" || !entry.new_value) return `${who} changed the ${field}`;

  const from = entry.old_value ? ` from ${valueLabel(entry.field, entry.old_value)}` : "";
  return `${who} changed ${field}${from} to ${valueLabel(entry.field, entry.new_value)}`;
}
