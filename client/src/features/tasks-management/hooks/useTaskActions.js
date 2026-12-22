import { useAuth } from "@/features/auth/hooks/useAuth";
import { useTransitionFlow } from "@/features/tasks-management/hooks/useTransitionFlow";
import { availableTaskActions } from "@/features/tasks-management/utils/taskTransitions";
import { isAdminOrManagerRole } from "@/shared/utils/rbac";

export function useTaskActions({ task, projectManagerId, onDone }) {
  const { teamRole, teamMemberId } = useAuth();
  const flow = useTransitionFlow(onDone);
  const isManager = isAdminOrManagerRole(teamRole) || projectManagerId === teamMemberId;

  return {
    actions: availableTaskActions(task, { teamMemberId, isManager }),
    select: (action) => flow.select(task, action),
    isSaving: flow.isSaving,
    modal: flow.modal,
  };
}
