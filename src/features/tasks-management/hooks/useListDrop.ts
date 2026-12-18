import { useState } from "react";

import { TASK_PRIORITY_LABELS } from "@/features/tasks-management/constants/taskPriorities";
import { useBoardMove } from "@/features/tasks-management/hooks/useBoardMove";
import { useMoveTask } from "@/features/tasks-management/hooks/useMoveTask";
import type { TaskGroupId } from "@/features/tasks-management/types/taskList";
import type { Task, TaskPriority } from "@/features/tasks-management/types/types";
import { listDropTarget } from "@/features/tasks-management/utils/taskListDrop";
import { updateSubtask } from "@/services/tasks/subtasksService";
import { updateTask } from "@/services/tasks/taskMutationsService";
import { errorMessage } from "@/shared/utils/errorMessage";
import { showToast } from "@/shared/utils/showToast";

type Options = { tasks: Task[]; groupBy: TaskGroupId; reload: () => Promise<void> };

/** A list row dropped on a group: status runs the lifecycle action, priority saves, due reschedules. */
export function useListDrop({ tasks, groupBy, reload }: Options) {
  const board = useBoardMove({ tasks, reload });
  const due = useMoveTask({ reload });
  const [savingId, setSavingId] = useState<string | null>(null);

  const setPriority = async (task: Task, priority: TaskPriority) => {
    setSavingId(task.id);
    try {
      const update = task.parent_id ? updateSubtask : updateTask;
      await update(task.id, { priority, version: task.version });
      showToast("success", `"${task.title}" set to ${TASK_PRIORITY_LABELS[priority]} priority.`);
      await reload();
    } catch (error) {
      showToast("error", errorMessage(error, "Could not change the priority."));
    } finally {
      setSavingId(null);
    }
  };

  const dropTargetFor = (groupId: string) => listDropTarget(groupBy, groupId, new Date());

  const onDropTask = (taskId: string, groupId: string) => {
    const task = tasks.find((item) => item.id === taskId);
    const target = dropTargetFor(groupId);
    if (!task || !target) return;
    if (target.kind === "status") board.drop(taskId, target.status);
    if (target.kind === "priority" && task.priority !== target.priority) void setPriority(task, target.priority);
    if (target.kind === "due") due.move(task, target.due);
  };

  return {
    drop: { dropTargetFor, onDropTask, movingId: board.movingId ?? due.movingId ?? savingId },
    transitionModal: board.modal,
    rescheduleModal: due.modal,
  };
}
