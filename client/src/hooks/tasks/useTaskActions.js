import { useAuth } from "@/hooks/auth/useAuth";
import { useTransitionFlow } from "@/hooks/tasks/useTransitionFlow";
import { availableTaskActions } from "@/utils/tasks/taskTransitions";
import { isAdminOrManagerRole } from "@/utils/shared/rbac";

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
