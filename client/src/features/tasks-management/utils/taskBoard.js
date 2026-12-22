import { TASK_STATUSES } from "@/features/tasks-management/constants/taskStatuses";
import { availableTaskActions } from "@/features/tasks-management/utils/taskTransitions";

export function groupTasksByStatus(tasks) {
  const groups = new Map(TASK_STATUSES.map((status) => [status, []]));
  tasks.forEach((task) => groups.get(task.status)?.push(task));
  return groups;
}

/** A drag runs the lifecycle action that ends in the dropped column; the database still checks it. */
export function dropOnColumn(task, target, viewer) {
  if (task.status === target) return { kind: "same" };
  const action = availableTaskActions(task, viewer).find((candidate) => candidate.to === target);
  return action ? { kind: "action", action } : { kind: "blocked" };
}
