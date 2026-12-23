import { TASK_ACTIVITY_FIELD_LABELS } from "@/constants/tasks/taskDrawer";
import { TASK_PRIORITY_LABELS } from "@/constants/tasks/taskPriorities";
import { TASK_STATUS_LABELS } from "@/constants/tasks/taskStatuses";
import { formatTaskEtaShort } from "@/utils/tasks/taskDisplayUtils";
import { fromTaskDueAt } from "@/utils/tasks/taskDueUtils";

function valueLabel(field, value) {
  if (field === "status") return TASK_STATUS_LABELS[value] ?? value;
  if (field === "priority") return TASK_PRIORITY_LABELS[value] ?? value;
  if (field === "due_at") {
    const due = fromTaskDueAt(value);
    return formatTaskEtaShort(due.eta_date, due.eta_time);
  }
  return value;
}

// One sentence such as "Asha changed the status from To do to In progress"
export function describeTaskActivity(entry) {
  const who = entry.actor ?? "Someone";
  const field = TASK_ACTIVITY_FIELD_LABELS[entry.field ?? ""] ?? entry.field ?? "task";
  if (entry.field === "note" || entry.field === "reason") return `${who} added a ${field}: ${entry.new_value}`;
  // Reviewer values are ids, so they are not shown.
  if (entry.field === "reviewer_id" || !entry.new_value) return `${who} changed the ${field}`;

  const from = entry.old_value ? ` from ${valueLabel(entry.field, entry.old_value)}` : "";
  return `${who} changed the ${field}${from} to ${valueLabel(entry.field, entry.new_value)}`;
}
