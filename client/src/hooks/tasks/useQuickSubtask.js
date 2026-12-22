import { useQueryClient } from "@tanstack/react-query";

import { useAuth } from "@/hooks/auth/useAuth";
import { createSubtask } from "@/services/tasks/tasksService";
import { refreshTasks } from "@/utils/tasks/refreshTasks";
import { fromTaskDueAt, toTaskDueColumns } from "@/utils/tasks/taskDueUtils";
import { errorMessage } from "@/utils/shared/errorMessage";
import { showToast } from "@/utils/shared/showToast";

/** A subtask from a title alone: mine, medium, due with its parent (or today). */
export function useQuickSubtask(parent, reload) {
  const queryClient = useQueryClient();
  const { teamMemberId } = useAuth();

  return async (title) => {
    if (!teamMemberId) return false;
    const today = fromTaskDueAt(new Date().toISOString()).eta_date;
    try {
      await createSubtask(parent.id, {
        title,
        assignee_ids: [teamMemberId],
        priority: "medium",
        ...toTaskDueColumns(parent.eta_date || today, parent.eta_time || "7:00 PM"),
      });
      showToast("success", `"${title}" added.`);
      await Promise.all([refreshTasks(queryClient), reload?.()]);
      return true;
    } catch (error) {
      showToast("error", errorMessage(error, "Could not add the subtask."));
      return false;
    }
  };
}
