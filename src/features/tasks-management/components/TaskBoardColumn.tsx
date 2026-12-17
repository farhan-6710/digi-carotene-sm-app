import { useState } from "react";

import { TaskStatusBadge } from "@/features/tasks-management/components/TaskStatusBadge";
import { TaskBoardCard } from "@/features/tasks-management/components/TaskBoardCard";
import { TASK_BOARD_CARD_ESTIMATE_PX, TASK_BOARD_DRAG_TYPE } from "@/features/tasks-management/constants/taskBoard";
import { TASK_STATUS_LABELS } from "@/features/tasks-management/constants/taskStatuses";
import type { TaskBoardColumnProps } from "@/features/tasks-management/types/taskBoard";
import type { Task } from "@/features/tasks-management/types/types";
import { VirtualizedList } from "@/shared/components/VirtualizedList";
import { cn } from "@/shared/lib/utils";

const getTaskKey = (task: Task) => task.id;

/** One status column: count, drop target, windowed cards. */
export function TaskBoardColumn({ status, tasks, draggingId, movingId, onDragStart, onDragEnd, onDropTask, fullWidth = false }: TaskBoardColumnProps) {
  const [isOver, setIsOver] = useState(false);

  return (
    <section
      aria-label={`${TASK_STATUS_LABELS[status]} column`}
      onDragOver={(event) => {
        if (!draggingId) return;
        event.preventDefault();
        setIsOver(true);
      }}
      onDragLeave={() => setIsOver(false)}
      onDrop={(event) => {
        event.preventDefault();
        setIsOver(false);
        const taskId = event.dataTransfer.getData(TASK_BOARD_DRAG_TYPE);
        if (taskId) onDropTask(taskId, status);
      }}
      className={cn(
        "flex shrink-0 flex-col rounded-xl border border-border bg-muted/40",
        fullWidth ? "w-full" : "w-72",
        isOver && "border-primary bg-primary/5",
      )}
    >
      <h3 className="flex items-center gap-2 px-3 py-2.5 text-sm font-semibold text-foreground">
        <TaskStatusBadge status={status} />
        <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground tabular-nums">{tasks.length}</span>
      </h3>
      <VirtualizedList
        items={tasks}
        estimateSize={TASK_BOARD_CARD_ESTIMATE_PX}
        getItemKey={getTaskKey}
        className={cn("px-2 pb-2", !fullWidth && "max-h-[calc(100vh-18rem)] min-h-24")}
        empty={<p className="px-2 py-6 text-center text-xs text-muted-foreground">No tasks</p>}
        onWheel={(event) => event.stopPropagation()}
      >
        {(task) => (
          <div className="pr-0.5 pb-2">
            <TaskBoardCard
              task={task}
              draggable={!fullWidth && task.id !== movingId}
              isMoving={task.id === movingId}
              onDragStart={onDragStart}
              onDragEnd={onDragEnd}
              onStatusChange={fullWidth ? (next) => onDropTask(task.id, next) : undefined}
            />
          </div>
        )}
      </VirtualizedList>
    </section>
  );
}
