import { buildClientTaskDetailPath } from "@/constants/routes/clientPortalTaskRoutes";
import { CLIENT_TASKS_TABLE } from "@/constants/client-portal/tasksTable";
import { formatTaskEta } from "@/utils/tasks/taskDisplayUtils";
import { DataTableRow } from "@/components/shared/DataTableRow";
import { cn } from "@/lib/utils";
import { TaskPriorityBadge } from "@/components/tasks/TaskPriorityBadge";
import { TaskStatusBadge } from "@/components/tasks/TaskStatusBadge";
import { formatAssigneeLabel } from "@/utils/tasks/taskAssigneeListUtils";

// One task in the task table of a client
export function ClientTasksTableRow({ task }) {
  const projectLabel = task.projects?.project_name ?? "—";
  const assigneeLabel = formatAssigneeLabel(task.assignees, {
    member: task.assigned_to,
    client: task.client,
  });
  const etaFull = formatTaskEta(task.eta_date, task.eta_time);

  return (
    <DataTableRow
      to={buildClientTaskDetailPath(task.id)}
      className={cn(
        "grid items-center gap-4 px-4 py-3 sm:px-5",
        CLIENT_TASKS_TABLE.gridClass,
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
    </DataTableRow>
  );
}
