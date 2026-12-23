import { useEffect } from "react";

import { SubtasksSection } from "@/components/tasks/SubtasksSection";
import { TaskAttachments } from "@/components/tasks/TaskAttachments";
import { TaskChecklist } from "@/components/tasks/TaskChecklist";
import { TaskBlockers } from "@/components/tasks/TaskBlockers";
import { TaskDescription } from "@/components/tasks/TaskDescription";
import { TaskDetailTabs } from "@/components/tasks/TaskDetailTabs";
import { TaskFacts } from "@/components/tasks/TaskFacts";
import { TaskHeader } from "@/components/tasks/TaskHeader";
import { TaskMoreDetails } from "@/components/tasks/TaskMoreDetails";
import { TaskNextStep } from "@/components/tasks/TaskNextStep";
import { useAuth } from "@/hooks/auth/useAuth";
import { useIsWideScreen } from "@/hooks/tasks/useIsWideScreen";
import { useMemberName } from "@/hooks/tasks/useMemberName";
import { useQuickTaskEdit } from "@/hooks/tasks/useQuickTaskEdit";
import { listenForTaskChanges } from "@/lib/socket";
import { canEditTaskAccess, canEditTaskChecklist } from "@/utils/tasks/taskAccessUtils";

// An open task. The page on a wide screen shows the comments next to the details. In the drawer and on a phone the same
// parts are in the tabs Details, Comments and Activity
export function TaskView({ task, isDrawer, buildPath, onOpenForm, onDeleted }) {
  const { teamRole, teamMemberId } = useAuth();
  const isWide = useIsWideScreen() && !isDrawer;
  const quickEdit = useQuickTaskEdit(task);
  const reviewerName = useMemberName(task.reviewer_id);
  const canEdit = canEditTaskAccess({ task, teamRole, teamMemberId });
  const canEditParts = canEditTaskChecklist({ task, teamRole, teamMemberId });
  const openEditForm = () => onOpenForm({ task });

  // Load the task and its comments again when someone else changes them
  useEffect(listenForTaskChanges, []);

  const overview = (
    <>
      <TaskFacts task={task} canEdit={canEdit} quickEdit={quickEdit} />
      <TaskNextStep task={task} reviewerName={reviewerName} />
    </>
  );
  const parts = (
    <>
      <TaskDescription description={task.description} canEdit={canEdit} onEdit={openEditForm} />
      <SubtasksSection parentTask={task} buildPath={buildPath} onOpenForm={onOpenForm} />
      <TaskChecklist task={task} canEdit={canEditParts} />
      <TaskAttachments task={task} />
      <TaskBlockers task={task} canEdit={canEditParts} buildPath={buildPath} />
      <TaskMoreDetails task={task} reviewerName={reviewerName} />
    </>
  );

  return (
    <div className="space-y-5">
      <TaskHeader
        task={task}
        isDrawer={isDrawer}
        canEdit={canEdit}
        quickEdit={quickEdit}
        buildPath={buildPath}
        onEdit={openEditForm}
        onDeleted={onDeleted}
      />
      {isWide ? (
        <>
          {overview}
          <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <div className="min-w-0 space-y-5">{parts}</div>
            <div className="sticky top-6">
              <TaskDetailTabs task={task} />
            </div>
          </div>
        </>
      ) : (
        <TaskDetailTabs
          task={task}
          details={
            <div className="space-y-5">
              {overview}
              {parts}
            </div>
          }
        />
      )}
    </div>
  );
}
