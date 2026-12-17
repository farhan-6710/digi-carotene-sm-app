import { TaskBoard } from "@/features/tasks-management/components/TaskBoard";
import { TaskActionModal } from "@/features/tasks-management/components/TaskActionModal";
import { tasksDirectoryConfig } from "@/features/tasks-management/constants/tasksDirectory";
import { useBoardMove } from "@/features/tasks-management/hooks/useBoardMove";
import type { TasksBoardViewProps } from "@/features/tasks-management/types/taskBoard";

/** The Board under the shared filter row: drag a card to change its status. */
export function TasksBoardView({ tasks, isLoading, hasFilters, reload, statuses }: TasksBoardViewProps) {
  const move = useBoardMove({ tasks, reload });

  return (
    <div className="space-y-3">
      {tasks.length === 0 && !isLoading ? (
        <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
          {hasFilters ? "No tasks match those filters." : tasksDirectoryConfig.emptyMessage}
        </p>
      ) : null}
      <TaskBoard tasks={tasks} isLoading={isLoading} onDropTask={move.drop} movingId={move.movingId} statuses={statuses} />
      <TaskActionModal {...move.modal} />
    </div>
  );
}
