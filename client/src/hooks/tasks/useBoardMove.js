import { useAuth } from "@/hooks/auth/useAuth";
import { TASK_STATUS_LABELS } from "@/constants/tasks/taskStatuses";
import { useTransitionFlow } from "@/hooks/tasks/useTransitionFlow";
import { dropOnColumn } from "@/utils/tasks/taskBoard";
import { isAdminOrManagerRole } from "@/utils/shared/rbac";
import { showToast } from "@/utils/shared/showToast";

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
