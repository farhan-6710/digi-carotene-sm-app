import { SubtaskDetailSummary } from "@/components/tasks/SubtaskDetailSummary";
import { SubtaskEditDialog } from "@/components/tasks/SubtaskEditDialog";
import { TaskActions } from "@/components/tasks/TaskActions";
import { TaskActivityList } from "@/components/tasks/TaskActivityList";
import { TaskPanel } from "@/components/tasks/TaskPanel";
import { TaskHeader } from "@/components/tasks/TaskHeader";
import { useSubtaskView } from "@/hooks/tasks/useSubtaskView";
import { isTaskOverdue } from "@/utils/tasks/rescheduleUtils";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";

/** A subtask has no chat of its own. */
export function SubtaskView(props) {
  const view = useSubtaskView(props);
  const { parentTask, subtask, canEdit } = view;

  if (!parentTask || !subtask) {
    return view.isLoading ? <RowsSkeleton rows={8} /> : <p className="text-muted-foreground">{view.error ?? "Subtask not found."}</p>;
  }

  return (
    <div className="space-y-5">
      <TaskHeader
        taskId={subtask.id} isSubtask taskKey={props.taskKey} title={subtask.title} status={subtask.status} priority={subtask.priority} pagePath={props.pagePath}
        isOverdue={isTaskOverdue(subtask, new Date())} canEdit={canEdit} onSave={view.save}
        onEdit={canEdit ? () => view.openEditDialog(subtask) : undefined}
        onDeleted={props.onDeleted}
        actions={<TaskActions task={subtask} projectManagerId={parentTask.projects?.manager_id ?? null} onChanged={view.reload} />}
      />
      <SubtaskDetailSummary subtask={subtask} parentTaskTitle={parentTask.title} />
      <TaskPanel title="Activity">
        <TaskActivityList taskId={subtask.id} version={subtask.version} />
      </TaskPanel>
      {canEdit ? <SubtaskEditDialog parentTask={parentTask} dialog={view.dialog} /> : null}
    </div>
  );
}
