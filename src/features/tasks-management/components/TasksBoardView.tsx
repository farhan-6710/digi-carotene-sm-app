import { TaskBoard } from "@/features/tasks-management/components/TaskBoard";
import { TaskActionModal } from "@/features/tasks-management/components/TaskActionModal";
import { TaskTabFilter } from "@/features/tasks-management/components/TaskTabFilter";
import { TasksFilterBar } from "@/features/tasks-management/components/TasksFilterBar";
import { useBoardMove } from "@/features/tasks-management/hooks/useBoardMove";
import type { TasksBoardViewProps } from "@/features/tasks-management/types/taskBoard";

export function TasksBoardView({ filterProps, tasks, tab, onTabChange, reload }: TasksBoardViewProps) {
  const move = useBoardMove({ tasks, reload });

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <TasksFilterBar {...filterProps} />
        <TaskTabFilter value={tab} onChange={onTabChange} disabled={filterProps.isLoading} />
      </div>
      {tasks.length === 0 && !filterProps.isLoading ? (
        <p className="py-8 text-center text-sm text-muted-foreground">No tasks match those filters.</p>
      ) : null}
      <TaskBoard tasks={tasks} isLoading={filterProps.isLoading} onDropTask={move.drop} />
      <TaskActionModal {...move.modal} />
    </div>
  );
}
