import { useEffect, useState } from "react";

import { TaskDetailTabs } from "@/components/tasks/TaskDetailTabs";
import { SubtasksSection } from "@/components/tasks/SubtasksSection";
import { TaskAttachments } from "@/components/tasks/TaskAttachments";
import { TaskChecklist } from "@/components/tasks/TaskChecklist";
import { TaskDependencies } from "@/components/tasks/TaskDependencies";
import { TaskDetailSummary } from "@/components/tasks/TaskDetailSummary";
import { TaskFormDialog } from "@/components/tasks/TaskFormDialog";
import { TaskHeader } from "@/components/tasks/TaskHeader";
import { buildSubtaskDetailPath } from "@/constants/routes/tasksRoutes";
import { useAuth } from "@/hooks/auth/useAuth";
import { listenForTaskChanges } from "@/lib/socket";
import { canEditTaskAccess, canEditTaskChecklist } from "@/utils/tasks/taskAccessUtils";

// An open task. Drawer: one column with Details / Comments / Activity tabs. Page: details left, discussion right
export function TaskView({ task, isDrawer, onDeleted }) {
  const { teamRole, teamMemberId } = useAuth();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const canEdit = canEditTaskAccess({ task, teamRole, teamMemberId });
  const canEditParts = canEditTaskChecklist({ task, teamRole, teamMemberId });

  // Load the task and its comments again when someone else changes them
  useEffect(listenForTaskChanges, []);

  const details = (
    <div className="min-w-0 space-y-4">
      <TaskDetailSummary task={task} showTeamDetails />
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
        <TaskDetailTabs task={task} details={details} />
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          {details}
          <div className="lg:sticky lg:top-6">
            <TaskDetailTabs task={task} />
          </div>
        </div>
      )}
      {canEdit ? (
        <TaskFormDialog task={task} open={isEditOpen} onOpenChange={setIsEditOpen} onDeleted={onDeleted} />
      ) : null}
    </div>
  );
}
