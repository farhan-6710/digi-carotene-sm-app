import { useMemo, useState } from "react";

import { BoardSkeleton } from "@/components/shared/BoardSkeleton";
import { FadeIn } from "@/components/shared/FadeIn";
import { TaskBoardColumn } from "@/components/tasks/board/TaskBoardColumn";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TASK_STATUS_LABELS, TASK_STATUSES } from "@/constants/tasks/taskStatuses";
import { groupTasksByStatus } from "@/utils/tasks/taskBoard";

// The tasks as a board: all statuses next to each other, on a phone one at a time. Drag a card to another column to change
// its status, or use the menu of the card
export function TaskBoard({ tasks, isLoading, emptyMessage, tools, changes, onEditTask }) {
  const [draggingId, setDraggingId] = useState(null);
  const [phoneStatus, setPhoneStatus] = useState("todo");
  const tasksByStatus = useMemo(() => groupTasksByStatus(tasks), [tasks]);

  function dropTask(taskId, status) {
    setDraggingId(null);
    const task = tasks.find((item) => item.id === taskId);
    if (task) changes.status.moveToStatus(task, status);
  }

  const columnProps = {
    draggingId,
    onDropTask: dropTask,
    cardProps: { onDragStart: setDraggingId, onDragEnd: () => setDraggingId(null), changes, onEditTask },
  };

  if (isLoading) {
    return (
      <FadeIn className="space-y-3">
        {tools}
        <BoardSkeleton />
      </FadeIn>
    );
  }

  return (
    <FadeIn className="space-y-3">
      {tools}
      {tasks.length === 0 ? (
        <p className="card-surface px-4 py-6 text-center text-muted-foreground">{emptyMessage}</p>
      ) : null}
      <div className="hidden gap-3 overflow-x-auto pb-2 md:flex">
        {TASK_STATUSES.map((status) => (
          <TaskBoardColumn key={status} status={status} tasks={tasksByStatus.get(status)} {...columnProps} />
        ))}
      </div>
      <div className="space-y-3 md:hidden">
        <Select value={phoneStatus} onValueChange={setPhoneStatus}>
          <SelectTrigger className="w-full" aria-label="Status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {TASK_STATUSES.map((status) => (
              <SelectItem key={status} value={status}>
                {TASK_STATUS_LABELS[status]} ({tasksByStatus.get(status).length})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <TaskBoardColumn key={phoneStatus} status={phoneStatus} tasks={tasksByStatus.get(phoneStatus)} isFullWidth {...columnProps} />
      </div>
    </FadeIn>
  );
}
