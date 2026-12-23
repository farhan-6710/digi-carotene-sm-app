import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { QuickSubtaskInput } from "@/components/tasks/QuickSubtaskInput";
import { SubtaskFormDialog } from "@/components/tasks/SubtaskFormDialog";
import { SubtasksTable } from "@/components/tasks/SubtasksTable";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { fetchSubtasks } from "@/services/tasks/taskPageService";
import { canEditTaskAccess } from "@/utils/tasks/taskAccessUtils";

const NO_SUBTASKS = [];

// The subtasks of an open task. Everyone on the team who can open the task can add one.
// readOnly: for the client portal
export function SubtasksSection({ parentTask, buildDetailPath, readOnly = false }) {
  const { teamRole, teamMemberId } = useAuth();
  const [dialog, setDialog] = useState({ isOpen: false, subtask: null });

  // Fetch the subtasks using the tasks API
  const subtasksQuery = useQuery({
    queryKey: QUERY_KEYS.SUBTASKS(parentTask.id),
    queryFn: () => fetchSubtasks(parentTask.id),
  });

  return (
    <div className="space-y-3">
      {subtasksQuery.isError ? (
        <ErrorBanner message={subtasksQuery.error.message} onRetry={() => void subtasksQuery.refetch()} />
      ) : null}
      {readOnly ? null : <QuickSubtaskInput parentTask={parentTask} />}
      {subtasksQuery.isLoadingError ? null : (
        <SubtasksTable
          subtasks={subtasksQuery.data ?? NO_SUBTASKS}
          isLoading={subtasksQuery.isPending}
          canAdd={!readOnly}
          onAddSubtask={() => setDialog({ isOpen: true, subtask: null })}
          canEditSubtask={(subtask) => !readOnly && canEditTaskAccess({ task: subtask, teamRole, teamMemberId })}
          onEditSubtask={(subtask) => setDialog({ isOpen: true, subtask })}
          buildDetailPath={buildDetailPath}
        />
      )}
      {readOnly ? null : (
        <SubtaskFormDialog
          subtask={dialog.subtask}
          parentTask={parentTask}
          open={dialog.isOpen}
          onOpenChange={(isOpen) => setDialog({ ...dialog, isOpen })}
        />
      )}
    </div>
  );
}
