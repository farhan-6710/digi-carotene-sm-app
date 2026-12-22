import { useAuth } from "@/hooks/auth/useAuth";
import { QuickSubtaskInput } from "@/components/tasks/QuickSubtaskInput";
import { SubtaskDialog } from "@/components/tasks/SubtaskDialog";
import { SubtasksTable } from "@/components/tasks/SubtasksTable";
import { useQuickSubtask } from "@/hooks/tasks/useQuickSubtask";
import { useSubtaskDialog } from "@/hooks/tasks/useSubtaskDialog";
import { useSubtasksQuery } from "@/hooks/tasks/useSubtasksQuery";
import { useTaskSubtaskAssigneeScope } from "@/hooks/tasks/useTaskSubtaskAssigneeScope";
import { canCreateSubtaskAccess, canFullyEditSubtaskAccess } from "@/utils/tasks/subtaskAccessUtils";
import { ErrorBanner } from "@/components/shared/ErrorBanner";

export function SubtasksSection({
  parentTask,
  buildDetailPath,
  readOnly = false,
}) {
  const { teamRole, teamMemberId, clientId } = useAuth();
  const { subtasks, isLoading, error, setError, reload } = useSubtasksQuery(
    parentTask.id,
  );
  const { openAddDialog, openEditDialog, dialog } = useSubtaskDialog({
    parentTaskId: parentTask.id,
    reload,
    setError,
  });
  const quickAdd = useQuickSubtask(parentTask, reload);
  const { allowedMemberIds, allowedClientIds } =
    useTaskSubtaskAssigneeScope(parentTask);

  const canAdd = !readOnly && canCreateSubtaskAccess({
    task: parentTask,
    teamRole,
    teamMemberId,
    clientId,
  });

  return (
    <div className="space-y-3">
      {error ? <ErrorBanner message={error} /> : null}
      {canAdd && teamMemberId ? <QuickSubtaskInput onAdd={quickAdd} /> : null}
      {error && subtasks.length === 0 ? null : (
        <SubtasksTable
          subtasks={subtasks}
          isLoading={isLoading}
          canAdd={canAdd}
          onAddSubtask={openAddDialog}
          canEditSubtask={(subtask) =>
            !readOnly && canFullyEditSubtaskAccess({
              subtask,
              parentTask,
              teamRole,
              teamMemberId,
              clientId,
            })
          }
          onEditSubtask={openEditDialog}
          buildDetailPath={buildDetailPath}
        />
      )}
      {canAdd ? (
        <SubtaskDialog
          {...dialog}
          allowedMemberIds={allowedMemberIds}
          allowedClientIds={allowedClientIds}
        />
      ) : null}
    </div>
  );
}
