import { Link } from "react-router";

import { FadeIn } from "@/components/shared/FadeIn";
import { RecordColumns } from "@/components/shared/RecordColumns";
import { TaskActivityList } from "@/components/tasks/TaskActivityList";
import { TaskDescription } from "@/components/tasks/TaskDescription";
import { TaskDetailsCard } from "@/components/tasks/TaskDetailsCard";
import { TaskHero } from "@/components/tasks/TaskHero";
import { useAuth } from "@/hooks/auth/useAuth";
import { useMemberName } from "@/hooks/tasks/useMemberName";
import { useQuickTaskEdit } from "@/hooks/tasks/useQuickTaskEdit";
import { canEditTaskAccess } from "@/utils/tasks/taskAccessUtils";

// An open subtask: the same parts as a task, without comments and lists of its own
export function SubtaskView({ task: subtask, isDrawer, buildPath, onOpenForm, onDeleted }) {
  const { teamRole, teamMemberId } = useAuth();
  const quickEdit = useQuickTaskEdit(subtask);
  const reviewerName = useMemberName(subtask.reviewer_id);
  const canEdit = canEditTaskAccess({ task: subtask, teamRole, teamMemberId });
  const openEditForm = () => onOpenForm({ subtask, parentTask: subtask.parent });

  const work = (
    <>
      {/* A part that shows nothing leaves no gap */}
      <FadeIn className="empty:hidden">
        <TaskDescription description={subtask.description} canEdit={canEdit} onEdit={openEditForm} />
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
        canEdit={canEdit}
        quickEdit={quickEdit}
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
        <RecordColumns side={facts}>{work}</RecordColumns>
      )}
    </div>
  );
}
