import { Link } from "react-router";

import { TaskBlockedLock } from "@/features/tasks-management/components/TaskBlockedLock";
import { TaskUnreadBadge } from "@/features/tasks-management/components/TaskUnreadBadge";
import { TaskPriorityBadge } from "@/features/tasks-management/components/TaskPriorityBadge";
import { TaskMoveMenu } from "@/features/tasks-management/components/TaskMoveMenu";
import { TaskStatusBadge } from "@/features/tasks-management/components/TaskStatusBadge";
import { TASK_DRAG_TYPE } from "@/features/tasks-management/constants/myTasks";
import { useTaskDrawerPath } from "@/features/tasks-management/hooks/useTaskDrawerPath";
import type { MyTaskRowProps } from "@/features/tasks-management/types/myTasks";
import { formatTaskEta } from "@/features/tasks-management/utils/taskDisplayUtils";
import { cn } from "@/shared/lib/utils";

export function MyTaskRow({ task, isOverdue, onMove }: MyTaskRowProps) {
  const drawerPath = useTaskDrawerPath();

  return (
    <li
      className="flex items-center"
      draggable={Boolean(onMove)}
      onDragStart={(event) => event.dataTransfer.setData(TASK_DRAG_TYPE, task.id)}
    >
      <Link to={drawerPath(task.key)} draggable={false} className="flex min-w-0 flex-1 flex-col gap-2 px-4 py-3 hover:bg-muted/50 sm:flex-row sm:items-center sm:justify-between">
        <span className="min-w-0">
          <span className="flex items-center gap-1.5 text-sm font-medium text-foreground">
            <span className="truncate">{task.title}</span>
            <TaskBlockedLock taskId={task.id} />
            <TaskUnreadBadge taskId={task.id} />
          </span>
          <span className="block text-xs text-muted-foreground">
            {task.key} · {task.projects?.project_name ?? "—"}
          </span>
        </span>
        <span className="flex flex-wrap items-center gap-2 text-xs">
          <span className={cn(isOverdue ? "font-semibold text-destructive" : "text-muted-foreground")}>
            {formatTaskEta(task.eta_date, task.eta_time)}
          </span>
          <TaskPriorityBadge priority={task.priority} />
          <TaskStatusBadge status={task.status} />
        </span>
      </Link>
      {onMove ? <TaskMoveMenu task={task} onMove={onMove} /> : null}
    </li>
  );
}
