import { ChangeTaskStatusDialogs } from "@/components/tasks/ChangeTaskStatusDialogs";
import { TaskBoard } from "@/components/tasks/TaskBoard";
import { NO_TASKS_MESSAGE } from "@/constants/tasks/tasksTable";
import { useChangeTaskStatus } from "@/hooks/tasks/useChangeTaskStatus";

// The tasks as a board: drag a card to another column to change its status
export function TasksBoardView({ tasks, isLoading, hasFilters }) {
  const status = useChangeTaskStatus();

  function dropTask(taskId, newStatus) {
    const task = tasks.find((item) => item.id === taskId);
    if (task) status.moveToStatus(task, newStatus);
  }

  return (
    <div className="space-y-3">
      {tasks.length === 0 && !isLoading ? (
        <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
          {hasFilters ? "No tasks match those filters." : NO_TASKS_MESSAGE}
        </p>
      ) : null}
      <TaskBoard tasks={tasks} isLoading={isLoading} onDropTask={dropTask} movingId={status.savingId} />
      <ChangeTaskStatusDialogs status={status} />
    </div>
  );
}
