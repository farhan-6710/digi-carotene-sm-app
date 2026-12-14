import { Link } from "react-router";

import { TaskPriorityBadge } from "@/features/tasks-management/components/TaskPriorityBadge";
import { TaskStatusBadge } from "@/features/tasks-management/components/TaskStatusBadge";
import { buildSubtaskDetailPath, buildTaskDetailPath } from "@/features/tasks-management/constants/routes";
import type { MyTaskRowProps } from "@/features/tasks-management/types/myTasks";
import { formatTaskEta } from "@/features/tasks-management/utils/taskDisplayUtils";
import { cn } from "@/shared/lib/utils";

export function MyTaskRow({ task, isOverdue }: MyTaskRowProps) {
  const path = task.parent_id ? buildSubtaskDetailPath(task.parent_id, task.id) : buildTaskDetailPath(task.id);

  return (
    <li>
      <Link to={path} className="flex flex-col gap-2 px-4 py-3 hover:bg-muted/50 sm:flex-row sm:items-center sm:justify-between">
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium text-foreground">{task.title}</span>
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
    </li>
  );
}
