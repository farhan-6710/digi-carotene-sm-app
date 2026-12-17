import { useCallback, useState } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import type { ActionTask, CompletionBlock, CompletionOverride, TaskTransition } from "@/features/tasks-management/types/transitions";
import { completionOverrides } from "@/features/tasks-management/utils/taskCompletionGuard";
import { OpenItemsError, runTaskTransition } from "@/services/tasks/taskTransitionService";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { useLazyEntityList } from "@/shared/hooks/useLazyEntityList";
import { isAdminOrManagerRole, isAdminRole } from "@/shared/utils/rbac";
import { errorMessage } from "@/shared/utils/errorMessage";
import { showToast } from "@/shared/utils/showToast";

/** Runs a lifecycle action on any task, asking first for the reviewer, reason or confirmation it needs. */
export function useTransitionFlow(onDone: () => Promise<void>) {
  const [pending, setPending] = useState<{ task: ActionTask; action: TaskTransition } | null>(null);
  const [note, setNote] = useState("");
  const [reviewerId, setReviewerId] = useState("");
  const { teamRole } = useAuth();
  const [blocked, setBlocked] = useState<(CompletionBlock & { task: ActionTask; action: TaskTransition }) | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  /** The task whose action is saving, so a board card can show a spinner. */
  const [runningId, setRunningId] = useState<string | null>(null);
  const { items: reviewers, handleOpenChange: loadReviewers } = useLazyEntityList(fetchTeamMembers, { preload: false });

  const run = useCallback(
    async (task: ActionTask, action: TaskTransition, override?: CompletionOverride) => {
      setIsSaving(true);
      setRunningId(task.id);
      try {
        await runTaskTransition(task.id, action.id, { note, reviewerId, override });
        showToast("success", `"${task.title}": ${action.label.toLowerCase()} done.`);
        setPending(null);
        setBlocked(null);
        await onDone();
      } catch (error) {
        if (error instanceof OpenItemsError) {
          const viewer = { isAdmin: isAdminRole(teamRole), isAdminOrManager: isAdminOrManagerRole(teamRole) };
          setPending(null);
          setBlocked({ task, action, message: error.message, options: completionOverrides(error.open, viewer) });
          return;
        }
        showToast("error", errorMessage(error, "Could not update the task."));
      } finally {
        setIsSaving(false);
        setRunningId(null);
      }
    },
    [note, onDone, reviewerId, teamRole],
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
    runningId,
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
      blocked: blocked && { message: blocked.message, options: blocked.options },
      onBlockedClose: () => setBlocked(null),
      onOverride: async (override: CompletionOverride) => {
        if (blocked) await run(blocked.task, blocked.action, override);
      },
    },
  };
}
