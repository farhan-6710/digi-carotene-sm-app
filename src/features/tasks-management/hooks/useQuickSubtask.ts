import { useAuth } from "@/features/auth/hooks/useAuth";
import type { Task } from "@/features/tasks-management/types/types";
import { fromTaskDueAt } from "@/features/tasks-management/utils/taskDueUtils";
import { createSubtask } from "@/services/tasks/subtasksService";
import { errorMessage } from "@/shared/utils/errorMessage";
import { showToast } from "@/shared/utils/showToast";

/** A subtask from a title alone: mine, medium, due with its parent (or today). */
export function useQuickSubtask(parent: Task, reload: () => Promise<void>) {
  const { teamMemberId } = useAuth();

  return async (title: string): Promise<boolean> => {
    if (!teamMemberId) return false;
    const today = fromTaskDueAt(new Date().toISOString()).eta_date;
    try {
      await createSubtask(
        {
          parentTaskId: parent.id,
          title,
          description: "",
          assigneeTeamMemberIds: [teamMemberId],
          priority: "medium",
          etaDate: parent.eta_date || today,
          etaTime: parent.eta_time || "7:00 PM",
        },
        { teamMemberId },
      );
      showToast("success", `"${title}" added.`);
      await reload();
      return true;
    } catch (error) {
      showToast("error", errorMessage(error, "Could not add the subtask."));
      return false;
    }
  };
}
