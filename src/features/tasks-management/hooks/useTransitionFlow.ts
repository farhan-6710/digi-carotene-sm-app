import { useCallback, useState } from "react";

import type { ActionTask, TaskTransition } from "@/features/tasks-management/types/transitions";
import { runTaskTransition } from "@/services/tasks/taskTransitionService";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { useLazyEntityList } from "@/shared/hooks/useLazyEntityList";
import { errorMessage } from "@/shared/utils/errorMessage";
import { showToast } from "@/shared/utils/showToast";

/** Runs a lifecycle action on any task, asking first for the reviewer, reason or confirmation it needs. */
export function useTransitionFlow(onDone: () => Promise<void>) {
  const [pending, setPending] = useState<{ task: ActionTask; action: TaskTransition } | null>(null);
  const [note, setNote] = useState("");
  const [reviewerId, setReviewerId] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const { items: reviewers, handleOpenChange: loadReviewers } = useLazyEntityList(fetchTeamMembers, { preload: false });

  const run = useCallback(
    async (task: ActionTask, action: TaskTransition) => {
      setIsSaving(true);
      try {
        await runTaskTransition(task.id, action.id, { note, reviewerId });
        showToast("success", `"${task.title}": ${action.label.toLowerCase()} done.`);
        setPending(null);
        await onDone();
      } catch (error) {
        showToast("error", errorMessage(error, "Could not update the task."));
      } finally {
        setIsSaving(false);
      }
    },
    [note, onDone, reviewerId],
  );

  const select = (task: ActionTask, action: TaskTransition) => {
    // Completing past a reviewer is a manager override, so it is confirmed first.
    const needsModal = Boolean(action.input) || (action.id === "complete" && Boolean(task.reviewer_id));
    if (!needsModal) {
      void run(task, action);
      return;
    }
    setNote("");
    setReviewerId(task.reviewer_id ?? "");
    if (action.input === "reviewer") loadReviewers(true);
    setPending({ task, action });
  };

  return {
    select,
    isSaving,
    modal: {
      action: pending?.action ?? null,
      note,
      onNoteChange: setNote,
      reviewerId,
      onReviewerChange: setReviewerId,
      reviewers,
      isSaving,
      onClose: () => setPending(null),
      onConfirm: async () => {
        if (pending) await run(pending.task, pending.action);
      },
    },
  };
}
