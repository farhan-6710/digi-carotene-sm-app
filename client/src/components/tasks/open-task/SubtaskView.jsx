import { Link } from "react-router";

import { FadeIn } from "@/components/shared/FadeIn";
import { DetailColumns } from "@/components/shared/DetailColumns";
import { TaskFiles } from "@/components/tasks/files/TaskFiles";
import { TaskActivityList } from "@/components/tasks/open-task/TaskActivityList";
import { TaskDescription } from "@/components/tasks/open-task/TaskDescription";
import { TaskDetailsCard } from "@/components/tasks/open-task/TaskDetailsCard";
import { TaskHero } from "@/components/tasks/open-task/TaskHero";
import { useMemberName } from "@/hooks/tasks/useMemberName";
import { useTaskAccess } from "@/hooks/tasks/useTaskAccess";

// An open subtask: the same parts as a task, without comments and lists of its own
export function SubtaskView({ task: subtask, isDrawer, buildPath, onOpenForm, onDeleted }) {
  const reviewerName = useMemberName(subtask.reviewer_id);
  const canEdit = useTaskAccess().canEditTask(subtask);
  const openEditForm = () => onOpenForm({ subtask, parentTask: subtask.parent });

  const work = (
    <>
      {/* A part that shows nothing leaves no gap */}
      <FadeIn className="empty:hidden">
        <TaskDescription description={subtask.description} canEdit={canEdit} onEdit={openEditForm} />
      </FadeIn>
      <FadeIn>
        <TaskFiles task={subtask} />
      </FadeIn>
      <FadeIn as="section" className="space-y-2">
        <h2 className="section-title">Activity</h2>
        <TaskActivityList taskId={subtask.id} version={subtask.version} />
      </FadeIn>
      <FadeIn as="p" className="text-muted-foreground">
        Comments are on the task:{" "}
        <Link to={buildPath(subtask.parent)} className="text-primary hover:underline">
          {subtask.parent.title}
        </Link>
      </FadeIn>
    </>
  );
  const facts = <TaskDetailsCard task={subtask} reviewerName={reviewerName} />;

  return (
    <div className="space-y-5">
      <TaskHero
        task={subtask}
        isDrawer={isDrawer}
        reviewerName={reviewerName}
        buildPath={buildPath}
        onEdit={openEditForm}
        onDeleted={onDeleted}
      />
      {/* The drawer is too narrow for two columns */}
      {isDrawer ? (
        <>
          {facts}
          {work}
        </>
      ) : (
        <DetailColumns side={facts}>{work}</DetailColumns>
      )}
    </div>
  );
}
