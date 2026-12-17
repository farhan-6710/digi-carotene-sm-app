import { GripVertical } from "lucide-react";
import { Link } from "react-router";

import { TaskBlockedLock } from "@/features/tasks-management/components/TaskBlockedLock";
import { TaskDueText } from "@/features/tasks-management/components/TaskDueText";
import { TaskMoveMenu } from "@/features/tasks-management/components/TaskMoveMenu";
import { TaskPriorityBadge } from "@/features/tasks-management/components/TaskPriorityBadge";
import { TaskStatusBadge } from "@/features/tasks-management/components/TaskStatusBadge";
import { TaskUnreadBadge } from "@/features/tasks-management/components/TaskUnreadBadge";
import { TASK_DRAG_TYPE } from "@/features/tasks-management/constants/myTasks";
import { useTaskDrawerPath } from "@/features/tasks-management/hooks/useTaskDrawerPath";
import type { MyTaskRowProps } from "@/features/tasks-management/types/myTasks";
import { LoadingSpinner } from "@/shared/components/LoadingSpinner";
import { cn } from "@/shared/lib/utils";

/** Title and project on the left; due, priority, status and the move menu on the right (below on a phone). */
export function MyTaskRow({ task, onMove, isMoving = false }: MyTaskRowProps) {
  const drawerPath = useTaskDrawerPath();

  return (
    <li
      className={cn("group/row flex items-center transition-colors hover:bg-muted/40", onMove && "md:cursor-grab md:active:cursor-grabbing", isMoving && "opacity-60")}
      draggable={Boolean(onMove) && !isMoving}
      aria-busy={isMoving}
      onDragStart={(event) => event.dataTransfer.setData(TASK_DRAG_TYPE, task.id)}
    >
      <GripVertical
        className={cn("ml-2 hidden size-4 shrink-0 text-muted-foreground/40 group-hover/row:text-muted-foreground md:block", !onMove && "invisible")}
        aria-hidden="true"
      />
      <Link
        to={drawerPath(task.key)}
        draggable={false}
        className="flex min-w-0 flex-1 flex-col gap-1.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 md:pl-2"
      >
        <span className="min-w-0">
          <span className="flex items-center gap-1.5 text-sm font-medium text-foreground">
            <span className="truncate">{task.title}</span>
            <TaskBlockedLock taskId={task.id} />
            <TaskUnreadBadge taskId={task.id} />
          </span>
          <span className="block truncate text-xs text-muted-foreground">
            {task.key} · {task.projects?.project_name ?? "No project"}
          </span>
        </span>
        <span className="flex shrink-0 flex-wrap items-center gap-2">
          <TaskDueText task={task} className="text-xs" />
          <TaskPriorityBadge priority={task.priority} />
          <TaskStatusBadge status={task.status} />
        </span>
      </Link>
      {isMoving ? (
        <span role="status" aria-label="Moving" className="mr-2 flex size-9 shrink-0 items-center justify-center"><LoadingSpinner size="sm" /></span>
      ) : null}
      {!isMoving && onMove ? <TaskMoveMenu task={task} onMove={onMove} /> : null}
      {!isMoving && !onMove ? <span className="mr-2 size-9 shrink-0" aria-hidden="true" /> : null}
    </li>
  );
}
