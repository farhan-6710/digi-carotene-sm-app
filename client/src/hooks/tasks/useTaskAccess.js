import { useAuth } from "@/hooks/auth/useAuth";
import { usePermission } from "@/hooks/shared/usePermission";
import { canDeleteTask, canEditTask, managesTask } from "@/utils/tasks/taskAccessUtils";

// What the signed-in team member may do with one task. A task has more owners than one column, so ask here and not
// with can("tasks.update", task). A client gets false everywhere
export function useTaskAccess() {
  const { teamMemberId } = useAuth();
  const { getScope } = usePermission();
  const person = {
    memberId: teamMemberId,
    updateScope: getScope("tasks.update"),
    deleteScope: getScope("tasks.delete"),
  };

  return {
    teamMemberId,
    managesTask: (task) => managesTask(task, person),
    canEditTask: (task) => canEditTask(task, person),
    canDeleteTask: (task) => canDeleteTask(task, person),
  };
}
