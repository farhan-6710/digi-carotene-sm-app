import { DrawerHeader } from "@/features/tasks-management/components/DrawerHeader";
import { SubtaskDetailSummary } from "@/features/tasks-management/components/SubtaskDetailSummary";
import { TaskActions } from "@/features/tasks-management/components/TaskActions";
import { TaskActivityList } from "@/features/tasks-management/components/TaskActivityList";
import { buildSubtaskDetailPath } from "@/features/tasks-management/constants/routes";
import { useSubtaskDetailQuery } from "@/features/tasks-management/hooks/useSubtaskDetailQuery";
import type { DrawerSubtaskProps } from "@/features/tasks-management/types/taskDrawer";
import { LoadingSpinner } from "@/shared/components/LoadingSpinner";

/** A subtask has no chat of its own; editing stays on its full page. */
export function DrawerSubtask({ taskId, subtaskId, onChanged }: DrawerSubtaskProps) {
  const { parentTask, subtask, isLoading, error, reload } = useSubtaskDetailQuery(taskId, subtaskId);

  if (!parentTask || !subtask) {
    return isLoading ? <LoadingSpinner /> : <p className="text-muted-foreground">{error ?? "Subtask not found."}</p>;
  }

  return (
    <div className="space-y-4">
      <DrawerHeader task={subtask} taskKey="Subtask" pagePath={buildSubtaskDetailPath(taskId, subtaskId)} />
      <div className="flex flex-wrap gap-2">
        <TaskActions
          task={subtask}
          projectManagerId={parentTask.projects?.manager_id ?? null}
          onDone={async () => {
            await reload();
            await onChanged();
          }}
        />
      </div>
      <SubtaskDetailSummary subtask={subtask} parentTaskTitle={parentTask.title} />
      <TaskActivityList taskId={subtaskId} version={subtask.version} />
    </div>
  );
}
