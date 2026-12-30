import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { ChangeStatusDialog } from "@/components/tasks/change-task/ChangeStatusDialog";
import { DeleteTasksDialog } from "@/components/tasks/bulk/DeleteTasksDialog";
import { TaskBulkMenus } from "@/components/tasks/bulk/TaskBulkMenus";
import { TaskBulkPickDialog } from "@/components/tasks/bulk/TaskBulkPickDialog";
import { Button } from "@/components/ui/button";
import { updateTasksInBulk } from "@/services/tasks/tasksService";
import { showToast } from "@/utils/shared/showToast";
import { refreshTasks } from "@/utils/tasks/refreshTasks";
import { buildUndoSnapshot, bulkSummaryMessage, summarizeBulkResults } from "@/utils/tasks/taskBulk";

// How long the Undo button stays on the toast after a change
const UNDO_WINDOW_MS = 10_000;

// Stands in place of the search while tasks are selected: change or delete many at once. On a phone the number and Clear
// are above the four buttons
export function TaskBulkBar({ tasks, onClear }) {
  const queryClient = useQueryClient();
  const [pick, setPick] = useState(null); // the person, project or date to pick for all
  const [askingAction, setAskingAction] = useState(null); // the status change that needs an answer first
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const ids = tasks.map((task) => task.id);
  const keyById = new Map(tasks.map((task) => [task.id, task.key]));

  // Put the old values back using the tasks API
  const undoMutation = useMutation({
    mutationFn: (previous) => updateTasksInBulk({ ids: Object.keys(previous), action: "restore", values: previous }),
    onSuccess: (results) => {
      const summary = summarizeBulkResults(results);
      if (summary.failed.length) showToast("error", bulkSummaryMessage(summary, keyById));
      else showToast("success", "Change undone.");
      return refreshTasks(queryClient);
    },
    onError: (error) => showToast("error", error.message),
  });

  // Change the selected tasks using the tasks API, and say what happened to each
  const changeMutation = useMutation({
    mutationFn: ({ action, values }) => updateTasksInBulk({ ids, action, values }),
    onSuccess: (results, { action }) => {
      const summary = summarizeBulkResults(results);
      // A new status has sent notifications already, so it can't be undone
      const previous = action === "status" ? {} : buildUndoSnapshot(results);
      const undo = { duration: UNDO_WINDOW_MS, action: { label: "Undo", onClick: () => undoMutation.mutate(previous) } };
      showToast(
        summary.done === 0 ? "error" : "success",
        bulkSummaryMessage(summary, keyById),
        Object.keys(previous).length ? undo : undefined,
      );
      setPick(null);
      setAskingAction(null);
      return refreshTasks(queryClient);
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = changeMutation.isPending;

  const saveStatus = (action, answer) =>
    changeMutation.mutate({ action: "status", values: { action: action.id, ...answer } });

  function changeStatus(action) {
    // Completing without the reviewer's approval is asked first
    const needsAnswer = Boolean(action.input) || (action.id === "complete" && tasks.some((task) => task.reviewer_id));
    if (needsAnswer) setAskingAction(action);
    else saveStatus(action);
  }

  return (
    <div role="toolbar" aria-label="Change the selected tasks" className="grid w-screen max-w-full grid-cols-[auto_auto_1fr_1fr] items-center gap-2 md:flex md:w-auto md:flex-wrap">
      <span role="status" className="mr-1 font-semibold tabular-nums max-md:col-span-2 max-md:row-start-1">
        {tasks.length} selected
        {isSaving ? <LoadingSpinner size="sm" className="ml-2 inline-block" /> : null}
      </span>
      <TaskBulkMenus
        tasks={tasks}
        disabled={isSaving}
        onStatus={changeStatus}
        onPriority={(priority) => changeMutation.mutate({ action: "priority", values: { priority } })}
        onPick={setPick}
        onDelete={() => setIsDeleteOpen(true)}
      />
      <Button type="button" variant="ghost" size="sm" className="max-md:col-span-2 max-md:row-start-1 max-md:justify-self-end" disabled={isSaving} onClick={onClear}>
        <X aria-hidden="true" /> Clear
      </Button>

      <AnimatePresence>
        {pick ? (
          <TaskBulkPickDialog
            key="TaskBulkPickDialog"
            kind={pick}
            count={tasks.length}
            isSaving={isSaving}
            onApply={(values) => changeMutation.mutate({ action: pick, values })}
            onClose={() => setPick(null)}
          />
        ) : null}
        {askingAction ? (
          <ChangeStatusDialog
            key="ChangeStatusDialog"
            action={askingAction}
            isSaving={isSaving}
            onClose={() => setAskingAction(null)}
            onConfirm={(answer) => saveStatus(askingAction, answer)}
          />
        ) : null}
      </AnimatePresence>
      <DeleteTasksDialog ids={ids} open={isDeleteOpen} onOpenChange={setIsDeleteOpen} onDeleted={onClear} />
    </div>
  );
}
