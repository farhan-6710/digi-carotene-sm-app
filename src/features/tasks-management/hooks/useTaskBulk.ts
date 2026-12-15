import { useCallback, useMemo, useState } from "react";

import { UNDO_WINDOW_MS } from "@/features/tasks-management/constants/taskBulk";
import type { TaskBulkAction } from "@/features/tasks-management/types/taskBulk";
import type { Task } from "@/features/tasks-management/types/types";
import { buildUndoSnapshot, bulkSummaryMessage, summarizeBulkResults } from "@/features/tasks-management/utils/taskBulk";
import { runTaskBulk } from "@/services/tasks/taskBulkService";
import { errorMessage } from "@/shared/utils/errorMessage";
import { showToast } from "@/shared/utils/showToast";

/** Runs a bulk change on the selected tasks, tells what happened per task and offers a 10 s undo. */
export function useTaskBulk({ tasks, selectedIds, reload }: { tasks: Task[]; selectedIds: string[]; reload: () => Promise<void> }) {
  const [isBusy, setIsBusy] = useState(false);
  const keyById = useMemo(() => new Map(tasks.map((task) => [task.id, task.key])), [tasks]);

  const undo = useCallback(
    async (snapshot: Record<string, Record<string, unknown>>) => {
      try {
        const results = await runTaskBulk(Object.keys(snapshot), "restore", snapshot);
        const summary = summarizeBulkResults(results);
        showToast(summary.failed.length ? "error" : "success", summary.failed.length ? bulkSummaryMessage(summary, keyById) : "Change undone.");
        await reload();
      } catch (error) {
        showToast("error", errorMessage(error, "Could not undo."));
      }
    },
    [keyById, reload],
  );

  /** Resolves true when the call went through (some tasks may still have failed). */
  const run = useCallback(
    async (action: TaskBulkAction, payload: Record<string, unknown>, canUndo: boolean): Promise<boolean> => {
      if (isBusy || selectedIds.length === 0) return false;
      setIsBusy(true);
      try {
        const results = await runTaskBulk(selectedIds, action, payload);
        const summary = summarizeBulkResults(results);
        const snapshot = canUndo ? buildUndoSnapshot(results) : {};
        const canOfferUndo = Object.keys(snapshot).length > 0;
        showToast(
          summary.done === 0 ? "error" : "success",
          bulkSummaryMessage(summary, keyById),
          canOfferUndo
            ? { duration: UNDO_WINDOW_MS, action: { label: "Undo", onClick: () => void undo(snapshot) } }
            : undefined,
        );
        await reload();
        return true;
      } catch (error) {
        showToast("error", errorMessage(error, "Could not update the tasks."));
        return false;
      } finally {
        setIsBusy(false);
      }
    },
    [isBusy, keyById, reload, selectedIds, undo],
  );

  return { run, isBusy };
}
