import { Pencil } from "lucide-react";

import { SubtaskDetailSummary } from "@/features/tasks-management/components/SubtaskDetailSummary";
import { SubtaskEditDialog } from "@/features/tasks-management/components/SubtaskEditDialog";
import { TaskActions } from "@/features/tasks-management/components/TaskActions";
import { TaskActivityList } from "@/features/tasks-management/components/TaskActivityList";
import { TaskHeader } from "@/features/tasks-management/components/TaskHeader";
import { useSubtaskView } from "@/features/tasks-management/hooks/useSubtaskView";
import type { SubtaskViewProps } from "@/features/tasks-management/types/taskView";
import { isTaskOverdue } from "@/features/tasks-management/utils/rescheduleUtils";
import { LoadingSpinner } from "@/shared/components/LoadingSpinner";
import { Button } from "@/shared/ui/button";

/** A subtask has no chat of its own. */
export function SubtaskView(props: SubtaskViewProps) {
  const view = useSubtaskView(props);
  const { parentTask, subtask, canEdit } = view;

  if (!parentTask || !subtask) {
    return view.isLoading ? <LoadingSpinner /> : <p className="text-muted-foreground">{view.error ?? "Subtask not found."}</p>;
  }

  return (
    <div className="space-y-4">
      <TaskHeader
        taskKey={props.taskKey} title={subtask.title} priority={subtask.priority} pagePath={props.pagePath}
        isOverdue={isTaskOverdue(subtask, new Date())} canEdit={canEdit} onSave={view.save}
        onDelete={canEdit ? view.remove : undefined}
      />
      <div className="flex flex-wrap gap-2">
        <TaskActions task={subtask} projectManagerId={parentTask.projects?.manager_id ?? null} onDone={view.reload} />
        {canEdit ? (
          <Button type="button" variant="outline" onClick={() => view.openEditDialog(subtask)}>
            <Pencil className="mr-2 size-4" />
            Edit
          </Button>
        ) : null}
      </div>
      <SubtaskDetailSummary subtask={subtask} parentTaskTitle={parentTask.title} />
      <TaskActivityList taskId={subtask.id} version={subtask.version} />
      {canEdit ? <SubtaskEditDialog parentTask={parentTask} dialog={view.dialog} /> : null}
    </div>
  );
}
