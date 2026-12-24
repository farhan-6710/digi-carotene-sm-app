import { useEffect } from "react";

import { FadeIn } from "@/components/shared/FadeIn";
import { RecordColumns } from "@/components/shared/RecordColumns";
import { SubtasksSection } from "@/components/tasks/SubtasksSection";
import { TaskBlockers } from "@/components/tasks/TaskBlockers";
import { TaskChecklist } from "@/components/tasks/TaskChecklist";
import { TaskDescription } from "@/components/tasks/TaskDescription";
import { TaskDetailsCard } from "@/components/tasks/TaskDetailsCard";
import { TaskDetailTabs } from "@/components/tasks/TaskDetailTabs";
import { TaskHero } from "@/components/tasks/TaskHero";
import { useAuth } from "@/hooks/auth/useAuth";
import { useIsWideScreen } from "@/hooks/tasks/useIsWideScreen";
import { useMemberName } from "@/hooks/tasks/useMemberName";
import { useQuickTaskEdit } from "@/hooks/tasks/useQuickTaskEdit";
import { listenForTaskChanges } from "@/lib/socket";
import { canEditTaskAccess, canEditTaskChecklist } from "@/utils/tasks/taskAccessUtils";

// An open task. The page on a wide screen shows the work and the comments on the left and the facts on the right.
// In the drawer and on a phone the same parts are in the tabs Details, Comments and Activity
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

  // A part that shows nothing leaves no gap
  const work = (
    <>
      <FadeIn className="empty:hidden">
        <TaskDescription description={task.description} canEdit={canEdit} onEdit={openEditForm} />
      </FadeIn>
      <FadeIn className="empty:hidden">
        <SubtasksSection parentTask={task} buildPath={buildPath} onOpenForm={onOpenForm} />
      </FadeIn>
    </>
  );
  const facts = (
    <>
      <TaskDetailsCard task={task} reviewerName={reviewerName} />
      <FadeIn className="empty:hidden">
        <TaskBlockers task={task} canEdit={canEditParts} buildPath={buildPath} />
      </FadeIn>
      <FadeIn className="empty:hidden">
        <TaskChecklist task={task} canEdit={canEditParts} />
      </FadeIn>
    </>
  );

  return (
    <div className="space-y-5">
      <TaskHero
        task={task}
        isDrawer={isDrawer}
        canEdit={canEdit}
        quickEdit={quickEdit}
        reviewerName={reviewerName}
        buildPath={buildPath}
        onEdit={openEditForm}
        onDeleted={onDeleted}
      />
      {isWide ? (
        <RecordColumns side={facts}>
          {work}
          <TaskDetailTabs task={task} />
        </RecordColumns>
      ) : (
        <TaskDetailTabs
          task={task}
          isDrawer={isDrawer}
          details={
            <div className="space-y-5">
              {work}
              {facts}
            </div>
          }
        />
      )}
    </div>
  );
}
