import { useAuth } from "@/hooks/auth/useAuth";
import { fromTaskDueAt } from "@/utils/tasks/taskDueUtils";
import { createSubtask } from "@/services/tasks/subtasksService";
import { errorMessage } from "@/utils/shared/errorMessage";
import { showToast } from "@/utils/shared/showToast";

/** A subtask from a title alone: mine, medium, due with its parent (or today). */
export function useQuickSubtask(parent, reload) {
  const { teamMemberId } = useAuth();

  return async (title) => {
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
