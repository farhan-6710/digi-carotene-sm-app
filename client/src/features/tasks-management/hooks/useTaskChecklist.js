import { useCallback, useState } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { TASKS_CHANGED_EVENT } from "@/features/tasks-management/constants/taskEvents";
import { useQuickSubtask } from "@/features/tasks-management/hooks/useQuickSubtask";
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
export function useTaskChecklist(task) {
  const { teamMemberId } = useAuth();
  const load = useCallback(() => fetchChecklist(task.id), [task.id]);
  const { data, isLoading, error, reload } = useFetch(load, []);
  const addSubtask = useQuickSubtask(task, announceChange);
  const items = sortChecklist(data);
  /** Items with a write in flight: their row shows a spinner and takes no input. */
  const [pendingIds, setPendingIds] = useState([]);

  /** Runs a write on one item (or a new one: `null`), reloads, and toasts on failure. Resolves true on success. */
  const run = async (itemId, write, failure) => {
    if (itemId) setPendingIds((ids) => [...ids, itemId]);
    try {
      await write();
      await reload();
      return true;
    } catch (caught) {
      showToast("error", errorMessage(caught, failure));
      return false;
    } finally {
      if (itemId) setPendingIds((ids) => ids.filter((id) => id !== itemId));
    }
  };

  const add = (title) =>
    teamMemberId
      ? run(null, () => addChecklistItem({ taskId: task.id, title, sortOrder: nextSortOrder(items), teamMemberId }), "Could not add the item.")
      : Promise.resolve(false);

  const toggle = (item) =>
    teamMemberId ? run(item.id, () => setChecklistItemDone(item.id, !item.is_done, teamMemberId), "Could not update the item.") : undefined;

  const rename = (item, title) =>
    title.trim() && title.trim() !== item.title ? run(item.id, () => renameChecklistItem(item.id, title), "Could not rename the item.") : undefined;

  const remove = async (item) => {
    if (await run(item.id, () => deleteChecklistItem(item.id), "Could not delete the item.")) showToast("success", "Item deleted.");
  };

  const move = (movedId, targetId) => {
    const sortOrder = orderForDrop(items, movedId, targetId);
    return sortOrder === null ? undefined : run(movedId, () => reorderChecklistItem(movedId, sortOrder), "Could not move the item.");
  };

  /** Creates the subtask first, so a failure never loses the item. */
  const convert = async (item) => {
    setPendingIds((ids) => [...ids, item.id]);
    const created = await addSubtask(item.title);
    setPendingIds((ids) => ids.filter((id) => id !== item.id));
    if (!created) return;
    await run(item.id, () => deleteChecklistItem(item.id), "The subtask was created, but the item could not be removed.");
  };

  const isPending = (item) => pendingIds.includes(item.id);

  return { items, progress: checklistProgress(items), isPending, isLoading, error, add, toggle, rename, remove, move, convert };
}
