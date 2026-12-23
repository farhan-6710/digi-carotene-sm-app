import { TaskBoard } from "@/components/tasks/TaskBoard";

// The tasks as a board: drag a card to another column to change its status, or use the menu of the card
export function TasksBoardView({ tasks, isLoading, emptyMessage, emptyAction, tools, changes, onEditTask }) {
  function dropTask(taskId, newStatus) {
    const task = tasks.find((item) => item.id === taskId);
    if (task) changes.status.moveToStatus(task, newStatus);
  }

  return (
    <div className="space-y-3">
      {tools}
      {tasks.length === 0 && !isLoading ? (
        <div className="flex flex-wrap items-center justify-center gap-3 rounded-xl border bg-card px-4 py-6 text-muted-foreground">
          {emptyMessage}
          {emptyAction}
        </div>
      ) : null}
      <TaskBoard tasks={tasks} isLoading={isLoading} onDropTask={dropTask} changes={changes} onEditTask={onEditTask} />
    </div>
  );
}
