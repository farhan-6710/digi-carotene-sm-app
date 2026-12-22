import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { TASK_PRIORITY_LABELS } from "@/constants/tasks/taskPriorities";
import { useChangeTaskStatus } from "@/hooks/tasks/useChangeTaskStatus";
import { updateTask, updateTaskDue } from "@/services/tasks/tasksService";
import { showToast } from "@/utils/shared/showToast";
import { refreshTasks } from "@/utils/tasks/refreshTasks";
import { isTaskOverdue, rescheduledDue } from "@/utils/tasks/rescheduleUtils";
import { listDropTarget } from "@/utils/tasks/taskListDrop";

// What happens when a row of the list is dropped on another group: it gets the status, priority or due date of that group
export function useListDrop({ tasks, groupBy }) {
  const queryClient = useQueryClient();
  const status = useChangeTaskStatus();
  const [overdueMove, setOverdueMove] = useState(null); // { task, due } of an overdue task, which needs a reason first

  // Save the priority using the tasks API
  const priorityMutation = useMutation({
    mutationFn: ({ task, priority }) => updateTask(task.id, { priority, version: task.version }),
    onSuccess: (_answer, { task, priority }) => {
      showToast("success", `"${task.title}" set to ${TASK_PRIORITY_LABELS[priority]} priority.`);
      return refreshTasks(queryClient);
    },
    onError: (error) => showToast("error", error.message),
  });

  // Save the due date using the tasks API
  const dueMutation = useMutation({
    mutationFn: ({ task, due, reason }) =>
      updateTaskDue(task.id, { ...rescheduledDue(task, due.days, new Date()), reason }),
    onSuccess: (_answer, { task, due }) => {
      showToast("success", `"${task.title}" moved to ${due.label}.`);
      setOverdueMove(null);
      return refreshTasks(queryClient);
    },
    onError: (error) => showToast("error", error.message),
  });

  const dropTargetFor = (groupId) => listDropTarget(groupBy, groupId, new Date());

  function onDropTask(taskId, groupId) {
    const task = tasks.find((item) => item.id === taskId);
    const target = dropTargetFor(groupId);
    if (!task || !target) return;

    if (target.kind === "status") status.moveToStatus(task, target.status);
    if (target.kind === "priority" && task.priority !== target.priority) {
      priorityMutation.mutate({ task, priority: target.priority });
    }
    if (target.kind === "due") {
      if (isTaskOverdue(task, new Date())) setOverdueMove({ task, due: target.due });
      else dueMutation.mutate({ task, due: target.due });
    }
  }

  const saving = [priorityMutation, dueMutation].find((mutation) => mutation.isPending);

  return {
    drop: { dropTargetFor, onDropTask, movingId: status.savingId ?? saving?.variables.task.id ?? null },
    status,
    rescheduleDialog: {
      task: overdueMove?.task ?? null,
      isSaving: dueMutation.isPending,
      onClose: () => setOverdueMove(null),
      onConfirm: (reason) => dueMutation.mutate({ ...overdueMove, reason }),
    },
  };
}
