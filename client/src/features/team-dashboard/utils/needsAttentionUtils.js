import { buildSubtaskDetailPath, buildTaskDetailPath } from "@/features/tasks-management/constants/routes";
import { TASK_PRIORITY_LABELS } from "@/features/tasks-management/constants/taskPriorities";
import { TASK_STATUS_LABELS } from "@/features/tasks-management/constants/taskStatuses";
import { compareWorkItemsByPriority } from "@/features/team-dashboard/utils/workItemSortUtils";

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
  return entries.sort((a, b) => compareWorkItemsByPriority(a.work, b.work)).map((entry) => entry.item);
}
