import { useState } from "react";

import { Badge } from "@/components/reui/badge";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { TaskBoardCard } from "@/components/tasks/board/TaskBoardCard";
import { TASK_DRAG_TYPE } from "@/constants/tasks/taskLayout";
import { TASK_STEPS } from "@/constants/tasks/taskSteps";
import { TASK_STATUS_LABELS } from "@/constants/tasks/taskStatuses";
import { LongList } from "@/components/shared/LongList";
import { cn } from "@/lib/utils";

const CARD_HEIGHT_PX = 120; // about, until a card is measured
const getTaskKey = (task) => task.id;

// One status of the board with its tasks. A task can be dropped on it. cardProps: what every TaskBoardCard gets
export function TaskBoardColumn({ status, tasks, draggingId, onDropTask, isFullWidth, cardProps }) {
  const [isOver, setIsOver] = useState(false);

  return (
    <section
      aria-label={TASK_STATUS_LABELS[status]}
      onDragOver={(event) => {
        if (!draggingId) return;
        event.preventDefault();
        setIsOver(true);
      }}
      onDragLeave={() => setIsOver(false)}
      onDrop={(event) => {
        event.preventDefault();
        setIsOver(false);
        const taskId = event.dataTransfer.getData(TASK_DRAG_TYPE);
        if (taskId) onDropTask(taskId, status);
      }}
      className={cn(
        "flex shrink-0 flex-col card-surface",
        isFullWidth ? "w-full" : "w-68",
        isOver && "border-primary bg-chosen",
      )}
    >
      <h2 className="flex items-center justify-between gap-2 px-3 py-2.5 font-semibold">
        <StatusLabel label={TASK_STATUS_LABELS[status]} {...TASK_STEPS[status]} />
        <Badge variant="primary-light" className="tabular-nums">{tasks.length}</Badge>
      </h2>
      <LongList
        items={tasks}
        estimateSize={CARD_HEIGHT_PX}
        getItemKey={getTaskKey}
        className={cn("px-2 pb-2", !isFullWidth && "max-h-[calc(100vh-18rem)] min-h-24")}
        empty={<p className="px-2 py-6 text-center text-xs text-muted-foreground">No tasks</p>}
        onWheel={(event) => event.stopPropagation()}
      >
        {(task) => (
          <div className="pr-0.5 pb-2">
            <TaskBoardCard task={task} isDraggable={!isFullWidth} {...cardProps} />
          </div>
        )}
      </LongList>
    </section>
  );
}
