import { useAuth } from "@/features/auth/hooks/useAuth";
import { TASK_STATUS_LABELS } from "@/features/tasks-management/constants/taskStatuses";
import { useTransitionFlow } from "@/features/tasks-management/hooks/useTransitionFlow";
import { dropOnColumn } from "@/features/tasks-management/utils/taskBoard";
import { isAdminOrManagerRole } from "@/shared/utils/rbac";
import { showToast } from "@/shared/utils/showToast";

/** A card dropped on a column runs the matching lifecycle action. */
export function useBoardMove({ tasks, reload }) {
  const { teamRole, teamMemberId } = useAuth();
  const flow = useTransitionFlow(reload);

  const drop = (taskId, target) => {
    const task = tasks.find((item) => item.id === taskId);
    if (!task) return;
    const isManager = isAdminOrManagerRole(teamRole) || task.projects?.manager_id === teamMemberId;
    const result = dropOnColumn(task, target, { teamMemberId, isManager });
    if (result.kind === "action") flow.select(task, result.action);
    if (result.kind === "blocked") {
      showToast("error", `You can't move "${task.title}" to ${TASK_STATUS_LABELS[target]}.`);
    }
  };

  return { drop, movingId: flow.runningId, modal: flow.modal };
}
