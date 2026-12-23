import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { TASK_PRIORITY_LABELS } from "@/constants/tasks/taskPriorities";
import { useChangeTaskStatus } from "@/hooks/tasks/useChangeTaskStatus";
import { updateTask, updateTaskDue } from "@/services/tasks/tasksService";
import { showToast } from "@/utils/shared/showToast";
import { refreshTasks } from "@/utils/tasks/refreshTasks";
import { isTaskOverdue, rescheduledDue } from "@/utils/tasks/rescheduleUtils";

// What can be changed right in the list or on the board: status, priority and the day of a task.
// TaskChangeDialogs shows the questions that some changes need
export function useTaskChanges() {
  const queryClient = useQueryClient();
  const status = useChangeTaskStatus();
  const [asking, setAsking] = useState(null); // { task, day } that needs a reason, or a date when day is null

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
    mutationFn: ({ task, day, reason }) =>
      updateTaskDue(task.id, { ...rescheduledDue(task, day.days, new Date()), reason }),
    onSuccess: (_answer, { task, day }) => {
      showToast("success", `"${task.title}" moved to ${day.label}.`);
      setAsking(null);
      return refreshTasks(queryClient);
    },
    onError: (error) => showToast("error", error.message),
  });

  // day: { label, days } from today. A late task needs a reason first
  function moveToDay(task, day) {
    if (isTaskOverdue(task, new Date())) setAsking({ task, day });
    else dueMutation.mutate({ task, day });
  }

  const saving = [priorityMutation, dueMutation].find((mutation) => mutation.isPending);

  return {
    status,
    setPriority: (task, priority) => priorityMutation.mutate({ task, priority }),
    moveToDay,
    askForDay: (task) => setAsking({ task, day: null }),
    savingId: status.savingId ?? saving?.variables.task.id ?? null,
    reschedule: {
      ...asking,
      isSaving: dueMutation.isPending,
      onClose: () => setAsking(null),
      onConfirm: (answer) => dueMutation.mutate({ task: asking.task, ...answer }),
    },
  };
}
