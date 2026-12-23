import { useState } from "react";

import { SubtaskDetailSummary } from "@/components/tasks/SubtaskDetailSummary";
import { SubtaskFormDialog } from "@/components/tasks/SubtaskFormDialog";
import { TaskActivityList } from "@/components/tasks/TaskActivityList";
import { TaskHeader } from "@/components/tasks/TaskHeader";
import { TaskPanel } from "@/components/tasks/TaskPanel";
import { useAuth } from "@/hooks/auth/useAuth";
import { canEditTaskAccess } from "@/utils/tasks/taskAccessUtils";

// An open subtask: details and activity. A subtask has no chat of its own
export function SubtaskView({ task: subtask, isDrawer, onDeleted }) {
  const { teamRole, teamMemberId } = useAuth();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const canEdit = canEditTaskAccess({ task: subtask, teamRole, teamMemberId });

  return (
    <div className="space-y-5">
      <TaskHeader
        task={subtask}
        isDrawer={isDrawer}
        canEdit={canEdit}
        onEdit={() => setIsEditOpen(true)}
        onDeleted={onDeleted}
      />
      <SubtaskDetailSummary subtask={subtask} />
      <TaskPanel title="Activity">
        <TaskActivityList taskId={subtask.id} version={subtask.version} />
      </TaskPanel>
      {canEdit ? (
        <SubtaskFormDialog
          subtask={subtask}
          open={isEditOpen}
          onOpenChange={setIsEditOpen}
          onDeleted={onDeleted}
        />
      ) : null}
    </div>
  );
}
