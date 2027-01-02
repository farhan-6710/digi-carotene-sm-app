import { useSyncExternalStore } from "react";

import { FadeIn } from "@/components/shared/FadeIn";
import { DetailColumns } from "@/components/shared/DetailColumns";
import { SubtasksSection } from "@/components/tasks/subtasks/SubtasksSection";
import { TaskBlockers } from "@/components/tasks/blockers/TaskBlockers";
import { TaskChecklist } from "@/components/tasks/checklist/TaskChecklist";
import { TaskFiles } from "@/components/tasks/files/TaskFiles";
import { TaskDescription } from "@/components/tasks/open-task/TaskDescription";
import { TaskDetailsCard } from "@/components/tasks/open-task/TaskDetailsCard";
import { TaskDetailTabs } from "@/components/tasks/open-task/TaskDetailTabs";
import { TaskHero } from "@/components/tasks/open-task/TaskHero";
import { useMemberName } from "@/hooks/tasks/useMemberName";
import { useTaskAccess } from "@/hooks/tasks/useTaskAccess";

// The same width as `lg:` in the styles
const wideScreen = window.matchMedia("(min-width: 64rem)");

function listen(onChange) {
  wideScreen.addEventListener("change", onChange);
  return () => wideScreen.removeEventListener("change", onChange);
}

// True when the screen is wide enough for a task and its comments next to each other
function useIsWideScreen() {
  return useSyncExternalStore(listen, () => wideScreen.matches);
}

// An open task. The page on a wide screen shows the work and the comments on the left and the facts on the right.
// In the drawer and on a phone the same parts are in the tabs Details, Comments and Activity
export function TaskView({ task, isDrawer, buildPath, onOpenForm, onDeleted }) {
  const isWide = useIsWideScreen() && !isDrawer;
  const reviewerName = useMemberName(task.reviewer_id);
  const canEdit = useTaskAccess().canEditTask(task);
  const openEditForm = () => onOpenForm({ task });

  // A part that shows nothing leaves no gap
  const work = (
    <>
      <FadeIn className="empty:hidden">
        <TaskDescription description={task.description} canEdit={canEdit} onEdit={openEditForm} />
      </FadeIn>
      <FadeIn className="empty:hidden">
        <SubtasksSection parentTask={task} buildPath={buildPath} onOpenForm={onOpenForm} />
      </FadeIn>
      <FadeIn>
        <TaskFiles task={task} />
      </FadeIn>
    </>
  );
  const facts = (
    <>
      <TaskDetailsCard task={task} reviewerName={reviewerName} />
      <FadeIn className="empty:hidden">
        <TaskBlockers task={task} canEdit={canEdit} buildPath={buildPath} />
      </FadeIn>
      <FadeIn className="empty:hidden">
        <TaskChecklist task={task} canEdit={canEdit} />
      </FadeIn>
    </>
  );

  return (
    <div className="space-y-5">
      <TaskHero
        task={task}
        isDrawer={isDrawer}
        reviewerName={reviewerName}
        buildPath={buildPath}
        onEdit={openEditForm}
        onDeleted={onDeleted}
      />
      {isWide ? (
        <DetailColumns side={facts}>
          {work}
          <TaskDetailTabs task={task} />
        </DetailColumns>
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
