import { useState } from "react";

import { TaskGroupHeader } from "@/features/tasks-management/components/TaskGroupHeader";
import { TaskListRow } from "@/features/tasks-management/components/TaskListRow";
import { TASK_BOARD_DRAG_TYPE } from "@/features/tasks-management/constants/taskBoard";
import type { TaskListGroupProps } from "@/features/tasks-management/types/taskList";
import { cn } from "@/shared/lib/utils";

/** One group of rows on desktop. With `drop`, rows drag between groups and a group that takes drops lights up. */
export function TaskListGroup({ group, rowProps, columns, gridStyle, drop }: TaskListGroupProps) {
  const [isOver, setIsOver] = useState(false);
  const takesDrops = Boolean(drop?.dropTargetFor(group.id));

  return (
    <div
      className={cn("divide-y divide-border/60", isOver && "bg-primary/5 ring-2 ring-primary ring-inset")}
      onDragOver={(event) => {
        if (!takesDrops || !event.dataTransfer.types.includes(TASK_BOARD_DRAG_TYPE)) return;
        event.preventDefault();
        setIsOver(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsOver(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setIsOver(false);
        const taskId = event.dataTransfer.getData(TASK_BOARD_DRAG_TYPE);
        const alreadyHere = group.tasks.some((task) => task.id === taskId);
        if (drop && taskId && !alreadyHere) drop.onDropTask(taskId, group.id);
      }}
    >
      {group.label ? <TaskGroupHeader label={group.label} count={group.tasks.length} /> : null}
      {group.tasks.map((task) => (
        <TaskListRow
          key={task.id}
          {...rowProps(task)}
          columns={columns}
          gridStyle={gridStyle}
          selectable
          draggable={Boolean(drop)}
          isMoving={drop?.movingId === task.id}
        />
      ))}
    </div>
  );
}
