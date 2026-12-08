import { buildClientTaskDetailPath } from "@/features/client-portal/constants/taskRoutes";
import { CLIENT_TASKS_ROW_GRID_CLASS } from "@/features/client-portal/constants/tasksDirectory";
import type { ClientTasksTableRowProps } from "@/features/client-portal/types/components";
import { formatTaskEta } from "@/features/tasks-management/utils/taskDisplayUtils";
import { DirectoryTableRow } from "@/shared/components/DirectoryTableRow";
import { cn } from "@/shared/lib/utils";
import { TaskPriorityBadge } from "@/features/tasks-management/components/TaskPriorityBadge";
import { TaskStatusBadge } from "@/features/tasks-management/components/TaskStatusBadge";
import { formatAssigneeLabel } from "@/features/tasks-management/utils/taskAssigneeListUtils";

export function ClientTasksTableRow({ task }: ClientTasksTableRowProps) {
  const projectLabel = task.projects?.project_name ?? "—";
  const assigneeLabel = formatAssigneeLabel(task.assignees, {
    member: task.assigned_to,
    client: task.client,
  });
  const etaFull = formatTaskEta(task.eta_date, task.eta_time);

  return (
    <DirectoryTableRow
      to={buildClientTaskDetailPath(task.id)}
      className={cn(
        "grid items-center gap-4 px-4 py-3 sm:px-5",
        CLIENT_TASKS_ROW_GRID_CLASS,
      )}
    >
      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground">{task.title}</p>
        {task.description ? (
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {task.description}
          </p>
        ) : null}
      </div>

      <div className="min-w-0">
        <p className="truncate text-sm text-muted-foreground">{projectLabel}</p>
      </div>

      <div className="min-w-0">
        <p className="truncate text-sm text-muted-foreground">
          {task.created_by?.member_name ?? "—"}
        </p>
      </div>

      <div className="min-w-0">
        <p className="truncate text-sm text-muted-foreground">{assigneeLabel}</p>
      </div>

      <div>
        <TaskPriorityBadge priority={task.priority} className="w-fit" />
      </div>

      <div className="min-w-0">
        <p className="truncate text-sm text-muted-foreground">{etaFull}</p>
      </div>

      <div>
        <TaskStatusBadge status={task.status} className="w-fit" />
      </div>
    </DirectoryTableRow>
  );
}
