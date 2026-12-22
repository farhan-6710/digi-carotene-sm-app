import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { DrawerTabs } from "@/components/tasks/DrawerTabs";
import { SubtasksSection } from "@/components/tasks/SubtasksSection";
import { TaskAttachments } from "@/components/tasks/TaskAttachments";
import { TaskChecklist } from "@/components/tasks/TaskChecklist";
import { TaskDependencies } from "@/components/tasks/TaskDependencies";
import { TaskDetailSummary } from "@/components/tasks/TaskDetailSummary";
import { TaskDialog } from "@/components/tasks/TaskDialog";
import { TaskHeader } from "@/components/tasks/TaskHeader";
import { buildSubtaskDetailPath } from "@/constants/routes/tasksRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { useTaskRealtime } from "@/hooks/tasks/useTaskRealtime";
import { canEditTaskAccess, canEditTaskChecklist } from "@/utils/tasks/taskAccessUtils";

// An open task. Drawer: one column with Details / Comments / Activity tabs. Page: details left, discussion right
export function TaskView({ task, isDrawer, onDeleted }) {
  const queryClient = useQueryClient();
  const { teamRole, teamMemberId } = useAuth();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const canEdit = canEditTaskAccess({ task, teamRole, teamMemberId });
  const canEditParts = canEditTaskChecklist({ task, teamRole, teamMemberId });

  // Load the task or its comments again when someone else changes them
  useTaskRealtime({
    taskId: task.id,
    onTaskChange: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.OPEN_TASKS }),
    onCommentChange: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TASK_COMMENTS(task.id) }),
  });

  const details = (
    <div className="min-w-0 space-y-4">
      <TaskDetailSummary task={task} showBlockedReason />
      <TaskChecklist task={task} canEdit={canEditParts} />
      <TaskDependencies task={task} canEdit={canEditParts} />
      <TaskAttachments task={task} />
      <SubtasksSection parentTask={task} buildDetailPath={(id) => buildSubtaskDetailPath(task.id, id)} />
    </div>
  );

  return (
    <div className="space-y-5">
      <TaskHeader
        task={task}
        isDrawer={isDrawer}
        canEdit={canEdit}
        onEdit={() => setIsEditOpen(true)}
        onDeleted={onDeleted}
      />
      {isDrawer ? (
        <DrawerTabs task={task} details={details} />
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          {details}
          <div className="lg:sticky lg:top-6">
            <DrawerTabs task={task} />
          </div>
        </div>
      )}
      {canEdit ? (
        <TaskDialog task={task} open={isEditOpen} onOpenChange={setIsEditOpen} onDeleted={onDeleted} />
      ) : null}
    </div>
  );
}
