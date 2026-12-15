import { useCallback } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { TASKS_CHANGED_EVENT } from "@/features/tasks-management/constants/taskEvents";
import { useQuickSubtask } from "@/features/tasks-management/hooks/useQuickSubtask";
import type { ChecklistItem } from "@/features/tasks-management/types/checklist";
import type { Task } from "@/features/tasks-management/types/types";
import { checklistProgress, nextSortOrder, orderForDrop, sortChecklist } from "@/features/tasks-management/utils/checklistOrder";
import {
  addChecklistItem, deleteChecklistItem, fetchChecklist, renameChecklistItem, reorderChecklistItem, setChecklistItemDone,
} from "@/services/tasks/taskChecklistService";
import { useFetch } from "@/shared/hooks/useFetch";
import { errorMessage } from "@/shared/utils/errorMessage";
import { showToast } from "@/shared/utils/showToast";

const announceChange = async () => {
  window.dispatchEvent(new Event(TASKS_CHANGED_EVENT));
};

/** A task's checklist: load, add, tick, rename, reorder, delete, turn into a subtask. */
export function useTaskChecklist(task: Task) {
  const { teamMemberId } = useAuth();
  const load = useCallback(() => fetchChecklist(task.id), [task.id]);
  const { data, isLoading, error, reload } = useFetch<ChecklistItem[]>(load, []);
  const addSubtask = useQuickSubtask(task, announceChange);
  const items = sortChecklist(data);

  /** Runs a write, reloads, and toasts on failure. Resolves true on success. */
  const run = async (write: () => Promise<void>, failure: string): Promise<boolean> => {
    try {
      await write();
      await reload();
      return true;
    } catch (caught) {
      showToast("error", errorMessage(caught, failure));
      return false;
    }
  };

  const add = (title: string) =>
    teamMemberId
      ? run(() => addChecklistItem({ taskId: task.id, title, sortOrder: nextSortOrder(items), teamMemberId }), "Could not add the item.")
      : Promise.resolve(false);

  const toggle = (item: ChecklistItem) =>
    teamMemberId ? run(() => setChecklistItemDone(item.id, !item.is_done, teamMemberId), "Could not update the item.") : undefined;

  const rename = (item: ChecklistItem, title: string) =>
    title.trim() && title.trim() !== item.title ? run(() => renameChecklistItem(item.id, title), "Could not rename the item.") : undefined;

  const remove = async (item: ChecklistItem) => {
    if (await run(() => deleteChecklistItem(item.id), "Could not delete the item.")) showToast("success", "Item deleted.");
  };

  const move = (movedId: string, targetId: string) => {
    const sortOrder = orderForDrop(items, movedId, targetId);
    return sortOrder === null ? undefined : run(() => reorderChecklistItem(movedId, sortOrder), "Could not move the item.");
  };

  /** Creates the subtask first, so a failure never loses the item. */
  const convert = async (item: ChecklistItem) => {
    if (!(await addSubtask(item.title))) return;
    await run(() => deleteChecklistItem(item.id), "The subtask was created, but the item could not be removed.");
  };

  return { items, progress: checklistProgress(items), isLoading, error, add, toggle, rename, remove, move, convert };
}
