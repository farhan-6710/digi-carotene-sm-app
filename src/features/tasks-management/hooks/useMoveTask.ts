import { useState } from "react";

import { MOVE_TARGETS } from "@/features/tasks-management/constants/myTasks";
import type { MoveTargetId } from "@/features/tasks-management/types/myTasks";
import type { Task } from "@/features/tasks-management/types/types";
import { isTaskOverdue, rescheduledDue } from "@/features/tasks-management/utils/rescheduleUtils";
import { rescheduleTask } from "@/services/tasks/taskRescheduleService";
import { errorMessage } from "@/shared/utils/errorMessage";
import { showToast } from "@/shared/utils/showToast";

export function useMoveTask({ tasks, reload }: { tasks: Task[]; reload: () => Promise<void> }) {
  const [pending, setPending] = useState<{ task: Task; target: MoveTargetId } | null>(null);
  const [reason, setReason] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  /** The task being moved: its row shows a spinner until the list reloads. */
  const [movingId, setMovingId] = useState<string | null>(null);

  const save = async (task: Task, target: MoveTargetId, why?: string) => {
    setIsSaving(true);
    setMovingId(task.id);
    try {
      await rescheduleTask(task.id, rescheduledDue(task, target, new Date()), why);
      const label = MOVE_TARGETS.find((item) => item.id === target)?.label.toLowerCase();
      showToast("success", `"${task.title}" moved to ${label}.`);
      setPending(null);
      await reload();
    } catch (error) {
      showToast("error", errorMessage(error, "Could not move the task."));
    } finally {
      setIsSaving(false);
      setMovingId(null);
    }
  };

  /** An overdue task asks for a reason first. */
  const move = (task: Task, target: MoveTargetId) => {
    if (!isTaskOverdue(task, new Date())) {
      void save(task, target);
      return;
    }
    setReason("");
    setPending({ task, target });
  };

  return {
    move,
    movingId,
    drop: (taskId: string, target: MoveTargetId) => {
      const task = tasks.find((item) => item.id === taskId);
      if (task) move(task, target);
    },
    modal: {
      task: pending?.task ?? null,
      reason,
      onReasonChange: setReason,
      isSaving,
      onClose: () => setPending(null),
      onConfirm: async () => {
        if (!pending) return;
        if (!reason.trim()) {
          showToast("error", "Enter a reason.");
          return;
        }
        await save(pending.task, pending.target, reason);
      },
    },
  };
}
