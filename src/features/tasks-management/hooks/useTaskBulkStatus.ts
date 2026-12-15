import { useState } from "react";

import type { Task } from "@/features/tasks-management/types/types";
import type { TaskActionModalProps, TaskTransition } from "@/features/tasks-management/types/transitions";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { useLazyEntityList } from "@/shared/hooks/useLazyEntityList";

type Run = (action: "status", payload: Record<string, unknown>, canUndo: boolean) => Promise<boolean>;

/** A lifecycle action for the whole selection: the reason or reviewer is asked once. */
export function useTaskBulkStatus({ tasks, run, isBusy }: { tasks: Task[]; run: Run; isBusy: boolean }) {
  const [pending, setPending] = useState<TaskTransition | null>(null);
  const [note, setNote] = useState("");
  const [reviewerId, setReviewerId] = useState("");
  const { items: reviewers, handleOpenChange: loadReviewers } = useLazyEntityList(fetchTeamMembers, { preload: false });

  const execute = async (action: TaskTransition) => {
    const payload = { action: action.id, note: note.trim() || null, reviewer_id: reviewerId || null };
    // Status changes have side effects (notifications), so they are never undone.
    if (await run("status", payload, false)) setPending(null);
  };

  const select = (action: TaskTransition) => {
    const needsModal = Boolean(action.input) || (action.id === "complete" && tasks.some((task) => task.reviewer_id));
    if (!needsModal) {
      void execute(action);
      return;
    }
    setNote("");
    setReviewerId("");
    if (action.input === "reviewer") loadReviewers(true);
    setPending(action);
  };

  const modal: TaskActionModalProps = {
    action: pending,
    note,
    onNoteChange: setNote,
    reviewerId,
    onReviewerChange: setReviewerId,
    reviewers,
    isSaving: isBusy,
    onClose: () => setPending(null),
    onConfirm: async () => {
      if (pending) await execute(pending);
    },
    blocked: null,
    onOverride: async () => undefined,
    onBlockedClose: () => undefined,
  };

  return { select, modal };
}
