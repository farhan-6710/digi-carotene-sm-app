import { Link } from "react-router";

import { FadeIn } from "@/components/shared/FadeIn";
import { TaskActivityList } from "@/components/tasks/TaskActivityList";
import { TaskDescription } from "@/components/tasks/TaskDescription";
import { TaskFacts } from "@/components/tasks/TaskFacts";
import { TaskHeader } from "@/components/tasks/TaskHeader";
import { TaskMoreDetails } from "@/components/tasks/TaskMoreDetails";
import { TaskNextStep } from "@/components/tasks/TaskNextStep";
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

  return (
    <div className="space-y-5">
      <TaskHeader
        task={subtask}
        isDrawer={isDrawer}
        canEdit={canEdit}
        quickEdit={quickEdit}
        buildPath={buildPath}
        onEdit={openEditForm}
        onDeleted={onDeleted}
      />
      <TaskFacts task={subtask} canEdit={canEdit} quickEdit={quickEdit} />
      {/* A part that shows nothing leaves no gap */}
      <FadeIn className="empty:hidden">
        <TaskNextStep task={subtask} reviewerName={reviewerName} />
      </FadeIn>
      <FadeIn className="empty:hidden">
        <TaskDescription description={subtask.description} canEdit={canEdit} onEdit={openEditForm} />
      </FadeIn>
      <FadeIn className="empty:hidden">
        <TaskMoreDetails task={subtask} reviewerName={reviewerName} />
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
    </div>
  );
}
