import { useState } from "react";

import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { useLazyEntityList } from "@/shared/hooks/useLazyEntityList";

/** A lifecycle action for the whole selection: the reason or reviewer is asked once. */
export function useTaskBulkStatus({ tasks, run, isBusy }) {
  const [pending, setPending] = useState(null);
  const [note, setNote] = useState("");
  const [reviewerId, setReviewerId] = useState("");
  const { items: reviewers, handleOpenChange: loadReviewers } = useLazyEntityList(fetchTeamMembers, { preload: false });

  const execute = async (action) => {
    const payload = { action: action.id, note: note.trim() || null, reviewer_id: reviewerId || null };
    // Status changes have side effects (notifications), so they are never undone.
    if (await run("status", payload, false)) setPending(null);
  };

  const select = (action) => {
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

  const modal = {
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
