import { SubtaskDetailSummary } from "@/features/tasks-management/components/SubtaskDetailSummary";
import { SubtaskEditDialog } from "@/features/tasks-management/components/SubtaskEditDialog";
import { TaskActions } from "@/features/tasks-management/components/TaskActions";
import { TaskActivityList } from "@/features/tasks-management/components/TaskActivityList";
import { TaskPanel } from "@/features/tasks-management/components/TaskPanel";
import { TaskHeader } from "@/features/tasks-management/components/TaskHeader";
import { useSubtaskView } from "@/features/tasks-management/hooks/useSubtaskView";
import type { SubtaskViewProps } from "@/features/tasks-management/types/taskView";
import { isTaskOverdue } from "@/features/tasks-management/utils/rescheduleUtils";
import { RowsSkeleton } from "@/shared/components/skeletons/RowsSkeleton";

/** A subtask has no chat of its own. */
export function SubtaskView(props: SubtaskViewProps) {
  const view = useSubtaskView(props);
  const { parentTask, subtask, canEdit } = view;

  if (!parentTask || !subtask) {
    return view.isLoading ? <RowsSkeleton rows={8} /> : <p className="text-muted-foreground">{view.error ?? "Subtask not found."}</p>;
  }

  return (
    <div className="space-y-5">
      <TaskHeader
        taskKey={props.taskKey} title={subtask.title} status={subtask.status} priority={subtask.priority} pagePath={props.pagePath}
        isOverdue={isTaskOverdue(subtask, new Date())} canEdit={canEdit} onSave={view.save}
        onEdit={canEdit ? () => view.openEditDialog(subtask) : undefined}
        onDelete={canEdit ? view.remove : undefined}
        actions={<TaskActions task={subtask} projectManagerId={parentTask.projects?.manager_id ?? null} onDone={view.reload} />}
      />
      <SubtaskDetailSummary subtask={subtask} parentTaskTitle={parentTask.title} />
      <TaskPanel title="Activity">
        <TaskActivityList taskId={subtask.id} version={subtask.version} />
      </TaskPanel>
      {canEdit ? <SubtaskEditDialog parentTask={parentTask} dialog={view.dialog} /> : null}
    </div>
  );
}
