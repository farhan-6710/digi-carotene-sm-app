import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { TASK_STATUS_LABELS } from "@/constants/tasks/taskStatuses";
import { useAuth } from "@/hooks/auth/useAuth";
import { updateTaskStatus } from "@/services/tasks/tasksService";
import { isAdminOrManagerRole, isAdminRole } from "@/utils/shared/rbac";
import { showToast } from "@/utils/shared/showToast";
import { refreshTasks } from "@/utils/tasks/refreshTasks";
import { dropOnColumn } from "@/utils/tasks/taskBoard";
import { completionOverrides, parseOpenItems } from "@/utils/tasks/taskOpenItems";

// Changes the status of a task, for the buttons of a task and for dragging on the board and in the list.
// ChangeTaskStatusDialogs shows its questions. onChanged: reloads a task page, which is not in the lists
export function useChangeTaskStatus(onChanged) {
  const queryClient = useQueryClient();
  const { teamRole, teamMemberId } = useAuth();
  const [asking, setAsking] = useState(null); // { task, action } that needs a reviewer, a reason or a yes first
  const [stopped, setStopped] = useState(null); // { change, message, overrides } stopped by open items

  // Save the status using the tasks API
  const statusMutation = useMutation({
    mutationFn: ({ task, action, note, reviewer_id, override }) =>
      updateTaskStatus(task.id, { action: action.id, note, reviewer_id, override }),
    onSuccess: (_answer, { task, action }) => {
      showToast("success", `"${task.title}": ${action.label.toLowerCase()} done.`);
      setAsking(null);
      setStopped(null);
      return Promise.all([refreshTasks(queryClient), onChanged?.()]);
    },
    onError: (error, change) => {
      const openItems = parseOpenItems(error.code);
      if (!openItems) return showToast("error", error.message);

      // Blockers or subtasks are still open: say so, with the ways this person may go on
      const viewer = { isAdmin: isAdminRole(teamRole), isAdminOrManager: isAdminOrManagerRole(teamRole) };
      setAsking(null);
      setStopped({ change, message: error.message, overrides: completionOverrides(openItems, viewer) });
    },
  });

  function changeStatus(task, action) {
    // Completing without the reviewer's approval is asked first
    const needsAnswer = Boolean(action.input) || (action.id === "complete" && Boolean(task.reviewer_id));
    if (needsAnswer) setAsking({ task, action });
    else statusMutation.mutate({ task, action });
  }

  // A card or row dropped on a status does the action that leads there
  function moveToStatus(task, status) {
    const isManager = isAdminOrManagerRole(teamRole) || task.projects?.manager_id === teamMemberId;
    const drop = dropOnColumn(task, status, { teamMemberId, isManager });
    if (drop.kind === "action") changeStatus(task, drop.action);
    if (drop.kind === "blocked") {
      showToast("error", `You can't move "${task.title}" to ${TASK_STATUS_LABELS[status]}.`);
    }
  }

  return {
    changeStatus,
    moveToStatus,
    isSaving: statusMutation.isPending,
    savingId: statusMutation.isPending ? statusMutation.variables.task.id : null,
    asking,
    onAnswer: (answer) => statusMutation.mutate({ ...asking, ...answer }),
    onCancel: () => setAsking(null),
    stopped,
    onOverride: (override) => statusMutation.mutate({ ...stopped.change, override }),
    onLeaveStopped: () => setStopped(null),
  };
}
