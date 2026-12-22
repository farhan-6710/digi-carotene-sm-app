import { useCallback, useState } from "react";

import { TASKS_CHANGED_EVENT } from "@/features/tasks-management/constants/taskEvents";
import { addTaskDependency, fetchTaskDependencies, removeTaskDependency } from "@/services/tasks/taskDependencyService";
import { useFetch } from "@/shared/hooks/useFetch";
import { errorMessage } from "@/shared/utils/errorMessage";
import { showToast } from "@/shared/utils/showToast";

const EMPTY = { blockedBy: [], blocking: [] };

/** What blocks a task and what it blocks: load, add, remove. Lock icons in lists reload on the change event. */
export function useTaskDependencies(taskId) {
  const load = useCallback(() => fetchTaskDependencies(taskId), [taskId]);
  const { data, isLoading, error, reload } = useFetch(load, EMPTY);

  /** Resolves true on success; a failure (such as a loop) is shown as a toast. */
  const run = async (write, failure) => {
    try {
      await write();
      await reload();
      window.dispatchEvent(new Event(TASKS_CHANGED_EVENT));
      return true;
    } catch (caught) {
      showToast("error", errorMessage(caught, failure));
      return false;
    }
  };

  const add = (dependsOnId) => run(() => addTaskDependency(taskId, dependsOnId), "Could not add the dependency.");

  /** Links being removed: their row shows a spinner. */
  const [removingIds, setRemovingIds] = useState([]);

  const remove = async (link) => {
    setRemovingIds((ids) => [...ids, link.id]);
    const removed = await run(() => removeTaskDependency(link.id), "Could not remove the dependency.");
    setRemovingIds((ids) => ids.filter((id) => id !== link.id));
    if (removed) showToast("success", "Dependency removed.");
  };

  const isRemoving = (link) => removingIds.includes(link.id);

  return { ...data, isLoading, error, add, remove, isRemoving };
}
