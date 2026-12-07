import { buildSubtaskDetailPath, buildTaskDetailPath } from "@/features/tasks-management/constants/routes";
import { TASK_PRIORITY_LABELS } from "@/features/tasks-management/constants/taskPriorities";
import { TASK_STATUS_LABELS } from "@/features/tasks-management/constants/taskStatuses";
import type { Subtask, Task } from "@/features/tasks-management/types/types";
import type { TeamNeedsAttentionItem } from "@/features/team-dashboard/types/types";
import { compareWorkItemsByPriorityDesc } from "@/features/team-dashboard/utils/workItemSortUtils";

type WorkItem = Task | Subtask;

function toItem(work: WorkItem, kind: TeamNeedsAttentionItem["kind"], label: string, href: string): TeamNeedsAttentionItem {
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
 * Open tasks and subtasks as one list in `compareWorkItemsByPriorityDesc` order.
 * Note: that comparator puts LOW priority first (kept as the app already behaves).
 */
export function toNeedsAttentionItems(tasks: Task[], subtasks: Subtask[]): TeamNeedsAttentionItem[] {
  const entries = [
    ...tasks.map((task) => ({
      work: task as WorkItem,
      item: toItem(task, "task", `${task.projects?.project_name ?? "Task"} · ${task.title}`, buildTaskDetailPath(task.id)),
    })),
    ...subtasks.map((subtask) => ({
      work: subtask as WorkItem,
      item: toItem(
        subtask,
        "subtask",
        `Subtask · ${subtask.title}`,
        buildSubtaskDetailPath(subtask.parent_task_id, subtask.id),
      ),
    })),
  ];
  return entries.sort((a, b) => compareWorkItemsByPriorityDesc(a.work, b.work)).map((entry) => entry.item);
}
