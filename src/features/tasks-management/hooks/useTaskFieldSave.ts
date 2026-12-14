import type { TaskFieldPatch } from "@/features/tasks-management/types/taskView";
import { updateSubtask } from "@/services/tasks/subtasksService";
import { updateTask } from "@/services/tasks/taskMutationsService";
import { errorMessage } from "@/shared/utils/errorMessage";
import { showToast } from "@/shared/utils/showToast";

type Options = { id: string; version: number; isSubtask: boolean; reload: () => Promise<void> };

/** Saves one field at once and offers to undo it. */
export function useTaskFieldSave({ id, version, isSubtask, reload }: Options) {
  const update = isSubtask ? updateSubtask : updateTask;

  const apply = async (patch: TaskFieldPatch & { version?: number }) => {
    try {
      await update(id, patch);
      await reload();
      return true;
    } catch (error) {
      showToast("error", errorMessage(error, "Could not save the change."));
      return false;
    }
  };

  return async (patch: TaskFieldPatch, previous: TaskFieldPatch) => {
    if (!(await apply({ ...patch, version }))) return;
    showToast("success", "Saved.", { action: { label: "Undo", onClick: () => void apply(previous) } });
  };
}
