import { useCallback, useState } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import type { TaskActionsProps, TaskTransition } from "@/features/tasks-management/types/transitions";
import { availableTaskActions } from "@/features/tasks-management/utils/taskTransitions";
import { runTaskTransition } from "@/services/tasks/taskTransitionService";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { useLazyEntityList } from "@/shared/hooks/useLazyEntityList";
import { errorMessage } from "@/shared/utils/errorMessage";
import { isAdminOrManagerRole } from "@/shared/utils/rbac";
import { showToast } from "@/shared/utils/showToast";

export function useTaskActions({ task, projectManagerId, onDone }: TaskActionsProps) {
  const { teamRole, teamMemberId } = useAuth();
  const [pending, setPending] = useState<TaskTransition | null>(null);
  const [note, setNote] = useState("");
  const [reviewerId, setReviewerId] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const { items: reviewers, handleOpenChange: loadReviewers } = useLazyEntityList(fetchTeamMembers, { preload: false });

  const isManager = isAdminOrManagerRole(teamRole) || projectManagerId === teamMemberId;
  const actions = availableTaskActions(task, { teamMemberId, isManager });

  const run = useCallback(
    async (action: TaskTransition) => {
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
    [note, onDone, reviewerId, task.id, task.title],
  );

  const select = (action: TaskTransition) => {
    // Completing past a reviewer is a manager override, so it is confirmed first.
    const needsModal = Boolean(action.input) || (action.id === "complete" && Boolean(task.reviewer_id));
    if (!needsModal) {
      void run(action);
      return;
    }
    setNote("");
    setReviewerId(task.reviewer_id ?? "");
    if (action.input === "reviewer") loadReviewers(true);
    setPending(action);
  };

  return {
    actions,
    select,
    isSaving,
    modal: {
      action: pending,
      note,
      onNoteChange: setNote,
      reviewerId,
      onReviewerChange: setReviewerId,
      reviewers,
      isSaving,
      onClose: () => setPending(null),
      onConfirm: async () => {
        if (pending) await run(pending);
      },
    },
  };
}
