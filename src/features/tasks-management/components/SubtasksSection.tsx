import { useAuth } from "@/features/auth/hooks/useAuth";
import { QuickSubtaskInput } from "@/features/tasks-management/components/QuickSubtaskInput";
import { SubtaskDialog } from "@/features/tasks-management/components/SubtaskDialog";
import { SubtasksTable } from "@/features/tasks-management/components/SubtasksTable";
import { useQuickSubtask } from "@/features/tasks-management/hooks/useQuickSubtask";
import { useSubtaskDialog } from "@/features/tasks-management/hooks/useSubtaskDialog";
import { useSubtasksQuery } from "@/features/tasks-management/hooks/useSubtasksQuery";
import { useTaskSubtaskAssigneeScope } from "@/features/tasks-management/hooks/useTaskSubtaskAssigneeScope";
import type { SubtasksSectionProps } from "@/features/tasks-management/types/components";
import { canCreateSubtaskAccess, canFullyEditSubtaskAccess } from "@/features/tasks-management/utils/subtaskAccessUtils";
import { ErrorBanner } from "@/shared/components/ErrorBanner";

export function SubtasksSection({
  parentTask,
  buildDetailPath,
  readOnly = false,
}: SubtasksSectionProps) {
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
