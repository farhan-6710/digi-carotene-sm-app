import { TASK_PRIORITY_ORDER } from "@/constants/dashboard/teamDashboard";
import { buildSubtaskDetailPath, buildTaskDetailPath } from "@/constants/routes/tasksRoutes";
import { TASK_PRIORITY_LABELS } from "@/constants/tasks/taskPriorities";
import { TASK_STATUS_LABELS } from "@/constants/tasks/taskStatuses";

/** Highest priority first, then earliest ETA date and time. */
const compareByPriority = (a, b) =>
  TASK_PRIORITY_ORDER[a.priority] - TASK_PRIORITY_ORDER[b.priority] ||
  a.eta_date.localeCompare(b.eta_date) ||
  a.eta_time.localeCompare(b.eta_time);

function toItem(work, kind, label, href) {
  return {
    id: work.id,
    kind,
    label,
    priority: work.priority,
    priorityLabel: TASK_PRIORITY_LABELS[work.priority],
    statusLabel: TASK_STATUS_LABELS[work.status],
    scheduleLabel: `${work.eta_date} · ${work.eta_time}`,
    href,
  };
}

/**
 * Open tasks and subtasks as one list: highest priority first, then earliest ETA
 */
export function toNeedsAttentionItems(tasks, subtasks) {
  const entries = [
    ...tasks.map((task) => ({
      work: task,
      item: toItem(task, "task", `${task.projects?.project_name ?? "Task"} · ${task.title}`, buildTaskDetailPath(task.id)),
    })),
    ...subtasks.map((subtask) => ({
      work: subtask,
      item: toItem(
        subtask,
        "subtask",
        `Subtask · ${subtask.title}`,
        buildSubtaskDetailPath(subtask.parent_task_id, subtask.id),
      ),
    })),
  ];
  return entries.sort((a, b) => compareByPriority(a.work, b.work)).map((entry) => entry.item);
}
