import {
  NO_PROJECT_LABEL,
  TASK_DUE_BUCKET_LABELS,
  TASK_DUE_BUCKETS,
  UNASSIGNED_LABEL,
} from "@/constants/tasks/taskGrouping";
import { TASK_PRIORITY_LABELS, TASK_PRIORITIES } from "@/constants/tasks/taskPriorities";
import { TASK_STATUS_LABELS, TASK_STATUSES } from "@/constants/tasks/taskStatuses";
import { isTaskOverdue } from "@/utils/tasks/rescheduleUtils";
import { addDays, istDate, weekStart } from "@/utils/tasks/taskFilters";

// The due group a task belongs to
export function dueBucket(task, now) {
  if (!task.eta_date || !task.eta_time) return "no_date";
  if (isTaskOverdue(task, now)) return "overdue";
  const today = istDate(now.getTime());
  const thisWeek = weekStart(today);
  if (task.eta_date < today) return "earlier";
  if (task.eta_date === today) return "today";
  if (task.eta_date === addDays(today, 1)) return "tomorrow";
  if (task.eta_date <= addDays(thisWeek, 6)) return "this_week";
  if (task.eta_date <= addDays(thisWeek, 13)) return "next_week";
  return "later";
}

// A task of several people stands under each of them, so every group shows all that this person has
function assigneeNames(task) {
  const names = task.assignees.flatMap((assignee) => assignee.team_member?.member_name ?? []);
  return names.length ? names : [UNASSIGNED_LABEL];
}
const projectNames = (task) => [task.projects?.project_name ?? NO_PROJECT_LABEL];

function ordered(tasks, ids, labels, keyOf) {
  return ids
    .map((id) => ({ id, label: labels[id] ?? id, tasks: tasks.filter((task) => keyOf(task) === id) }))
    .filter((group) => group.tasks.length > 0);
}

// By name, A to Z, with the empty bucket last
function byName(tasks, namesOf, emptyLabel) {
  const names = [...new Set(tasks.flatMap(namesOf))].sort((a, b) =>
    a === emptyLabel ? 1 : b === emptyLabel ? -1 : a.localeCompare(b),
  );
  return names.map((name) => ({ id: name, label: name, tasks: tasks.filter((task) => namesOf(task).includes(name)) }));
}

// Splits already filtered and sorted tasks into groups; the order inside a group is kept
export function groupTasks(tasks, groupBy, now) {
  switch (groupBy) {
    case "status":
      return ordered(tasks, TASK_STATUSES, TASK_STATUS_LABELS, (task) => task.status);
    case "priority":
      return ordered(tasks, [...TASK_PRIORITIES].reverse(), TASK_PRIORITY_LABELS, (task) => task.priority);
    case "due":
      return ordered(tasks, TASK_DUE_BUCKETS, TASK_DUE_BUCKET_LABELS, (task) => dueBucket(task, now));
    case "assignee":
      return byName(tasks, assigneeNames, UNASSIGNED_LABEL);
    case "project":
      return byName(tasks, projectNames, NO_PROJECT_LABEL);
    default:
      return [{ id: "all", label: "", tasks }];
  }
}
