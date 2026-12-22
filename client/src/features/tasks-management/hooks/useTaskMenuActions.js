import { useAuth } from "@/features/auth/hooks/useAuth";
import { duplicateTaskWithSubtasks } from "@/services/tasks/taskDuplicateService";
import { deleteTask } from "@/services/tasks/taskMutationsService";
import { errorMessage } from "@/shared/utils/errorMessage";
import { showToast } from "@/shared/utils/showToast";

export function useTaskMenuActions({ task, onChanged, onDeleted }) {
  const { teamMemberId } = useAuth();

  const run = async (work, done, failed, after) => {
    try {
      await work();
      showToast("success", done);
      after();
      await onChanged();
    } catch (error) {
      showToast("error", errorMessage(error, failed));
    }
  };

  return {
    duplicate: teamMemberId
      ? () => run(() => duplicateTaskWithSubtasks(task, teamMemberId), "Task duplicated, with its subtasks.", "Could not duplicate.", () => {})
      : undefined,
    remove: () => run(() => deleteTask(task.id), "Task deleted.", "Could not delete.", onDeleted),
  };
}
