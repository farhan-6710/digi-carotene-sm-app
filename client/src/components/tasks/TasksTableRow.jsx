import { TASKS_GRID_CLASS } from "@/constants/tasks/tasksTable";
import { useTaskDrawerPath } from "@/hooks/tasks/useTaskDrawerPath";
import { formatTaskEta } from "@/utils/tasks/taskDisplayUtils";
import { DataTableRow } from "@/components/shared/DataTableRow";
import { cn } from "@/lib/utils";
import { TaskPriorityBadge } from "@/components/tasks/TaskPriorityBadge";
import { TaskStatusBadge } from "@/components/tasks/TaskStatusBadge";
import { formatAssigneeLabel } from "@/utils/tasks/taskAssigneeListUtils";
import { RowEditButton } from "@/components/shared/RowEditButton";

// One task in the list on a project page
export function TasksTableRow({ task, canEdit, onEdit }) {
  const drawerPath = useTaskDrawerPath();

  return (
    <DataTableRow
      to={drawerPath(task.key)}
      className={cn(
        "grid items-center gap-4 px-4 py-3 sm:px-5",
        TASKS_GRID_CLASS,
      )}
    >
      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground">{task.title}</p>
        {task.description ? (
          <p className="mt-0.5 truncate text-xs text-muted-foreground">{task.description}</p>
        ) : null}
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm text-muted-foreground">{task.projects?.project_name ?? "—"}</p>
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm text-muted-foreground">{task.created_by?.member_name ?? "—"}</p>
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm text-muted-foreground">{formatAssigneeLabel(task.assignees, { member: task.assigned_to, client: task.client })}</p>
      </div>
      <div>
        <TaskPriorityBadge priority={task.priority} className="w-fit" />
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm text-muted-foreground">{formatTaskEta(task.eta_date, task.eta_time)}</p>
      </div>
      <div>
        <TaskStatusBadge status={task.status} className="w-fit" />
      </div>
      <div className="flex justify-end">
        {canEdit ? (
          <RowEditButton label="Edit task" onClick={() => onEdit(task)} />
        ) : null}
      </div>
    </DataTableRow>
  );
}
