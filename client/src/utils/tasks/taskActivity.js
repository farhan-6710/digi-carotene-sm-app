import { TASK_PRIORITY_LABELS } from "@/constants/tasks/taskPriorities";
import { TASK_STATUS_LABELS } from "@/constants/tasks/taskStatuses";
import { formatTaskEtaShort } from "@/utils/tasks/taskDueText";
import { fromTaskDueAt } from "@/utils/tasks/taskDue";

const FIELD_LABELS = {
  status: "status",
  title: "task name",
  due_at: "due date",
  priority: "priority",
  reviewer_id: "reviewer",
  note: "note",
  reason: "reason",
};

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
  const field = FIELD_LABELS[entry.field ?? ""] ?? entry.field ?? "task";
  if (entry.field === "note" || entry.field === "reason") return `${who} added a ${field}: ${entry.new_value}`;
  // Someone finished the task although a subtask or a blocker was still open
  if (entry.field === "override") return `${who} completed the task with open items`;
  // Reviewer values are ids, so they are not shown.
  if (entry.field === "reviewer_id" || !entry.new_value) return `${who} changed the ${field}`;

  const from = entry.old_value ? ` from ${valueLabel(entry.field, entry.old_value)}` : "";
  return `${who} changed the ${field}${from} to ${valueLabel(entry.field, entry.new_value)}`;
}
