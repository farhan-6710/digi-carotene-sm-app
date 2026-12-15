import { TASK_STATUSES } from "@/features/tasks-management/constants/taskStatuses";
import type { BoardDrop } from "@/features/tasks-management/types/taskBoard";
import type { ActionTask, ActionViewer } from "@/features/tasks-management/types/transitions";
import type { Task, TaskStatus } from "@/features/tasks-management/types/types";
import { availableTaskActions } from "@/features/tasks-management/utils/taskTransitions";

export function groupTasksByStatus(tasks: Task[]): Map<TaskStatus, Task[]> {
  const groups = new Map<TaskStatus, Task[]>(TASK_STATUSES.map((status) => [status, []]));
  tasks.forEach((task) => groups.get(task.status)?.push(task));
  return groups;
}

/** A drag runs the lifecycle action that ends in the dropped column; the database still checks it. */
export function dropOnColumn(task: ActionTask, target: TaskStatus, viewer: ActionViewer): BoardDrop {
  if (task.status === target) return { kind: "same" };
  const action = availableTaskActions(task, viewer).find((candidate) => candidate.to === target);
  return action ? { kind: "action", action } : { kind: "blocked" };
}
