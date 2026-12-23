import { FadeIn } from "@/components/shared/FadeIn";
import { TaskBoard } from "@/components/tasks/TaskBoard";

// The tasks as a board: drag a card to another column to change its status, or use the menu of the card
export function TasksBoardView({ tasks, isLoading, emptyMessage, tools, changes, onEditTask }) {
  function dropTask(taskId, newStatus) {
    const task = tasks.find((item) => item.id === taskId);
    if (task) changes.status.moveToStatus(task, newStatus);
  }

  return (
    <FadeIn className="space-y-3">
      {tools}
      {tasks.length === 0 && !isLoading ? (
        <p className="raised-card px-4 py-6 text-center text-muted-foreground">{emptyMessage}</p>
      ) : null}
      <TaskBoard tasks={tasks} isLoading={isLoading} onDropTask={dropTask} changes={changes} onEditTask={onEditTask} />
    </FadeIn>
  );
}
