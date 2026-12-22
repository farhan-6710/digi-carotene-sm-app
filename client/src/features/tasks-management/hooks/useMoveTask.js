import { useState } from "react";

import { isTaskOverdue, rescheduledDue } from "@/features/tasks-management/utils/rescheduleUtils";
import { rescheduleTask } from "@/services/tasks/taskRescheduleService";
import { errorMessage } from "@/shared/utils/errorMessage";
import { showToast } from "@/shared/utils/showToast";

/** Reschedules a task; an overdue one asks for a reason first. */
export function useMoveTask({ reload }) {
  const [pending, setPending] = useState(null);
  const [reason, setReason] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  /** The task being moved: its row shows a spinner until the list reloads. */
  const [movingId, setMovingId] = useState(null);

  const save = async (task, target, why) => {
    setIsSaving(true);
    setMovingId(task.id);
    try {
      await rescheduleTask(task.id, rescheduledDue(task, target.days, new Date()), why);
      showToast("success", `"${task.title}" moved to ${target.label}.`);
      setPending(null);
      await reload();
    } catch (error) {
      showToast("error", errorMessage(error, "Could not move the task."));
    } finally {
      setIsSaving(false);
      setMovingId(null);
    }
  };

  const move = (task, target) => {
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
