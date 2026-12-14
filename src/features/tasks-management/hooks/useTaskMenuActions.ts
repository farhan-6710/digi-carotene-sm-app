import { useAuth } from "@/features/auth/hooks/useAuth";
import type { Task } from "@/features/tasks-management/types/types";
import { toDuplicateTaskInput } from "@/features/tasks-management/utils/taskDuplicateUtils";
import { createTask, deleteTask } from "@/services/tasks/taskMutationsService";
import { errorMessage } from "@/shared/utils/errorMessage";
import { showToast } from "@/shared/utils/showToast";

type Options = { task: Task; onChanged: () => Promise<void>; onDeleted: () => void };

export function useTaskMenuActions({ task, onChanged, onDeleted }: Options) {
  const { teamMemberId } = useAuth();

  const run = async (work: () => Promise<unknown>, done: string, failed: string, after: () => void) => {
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
      ? () => run(() => createTask(toDuplicateTaskInput(task), teamMemberId), "Task duplicated.", "Could not duplicate.", () => {})
      : undefined,
    remove: () => run(() => deleteTask(task.id), "Task deleted.", "Could not delete.", onDeleted),
  };
}
