import {
  TASKS_BULK_ROW_GRID_CLASS,
  TASKS_ROW_GRID_CLASS,
} from "@/constants/tasks/tasksDirectory";
import { useTaskDrawerPath } from "@/hooks/tasks/useTaskDrawerPath";
import { formatTaskEta } from "@/utils/tasks/taskDisplayUtils";
import { RowCheckbox } from "@/components/shared/RowCheckbox";
import { DataTableRow } from "@/components/shared/DataTableRow";
import { cn } from "@/lib/utils";
import { TaskPriorityBadge } from "@/components/tasks/TaskPriorityBadge";
import { TaskStatusBadge } from "@/components/tasks/TaskStatusBadge";
import { formatAssigneeLabel } from "@/utils/tasks/taskAssigneeListUtils";
import { RowEditButton } from "@/components/shared/RowEditButton";

export function TasksTableRow({
  task, canEdit, canDelete = false, selected = false, onToggleSelect, onEdit, detailPath,
}) {
  const drawerPath = useTaskDrawerPath();
  const href = detailPath ?? drawerPath(task.key);

  return (
    <DataTableRow
      to={href}
      className={cn(
        "grid items-center gap-4 px-4 py-3 sm:px-5",
        canDelete ? TASKS_BULK_ROW_GRID_CLASS : TASKS_ROW_GRID_CLASS,
      )}
    >
      {canDelete && onToggleSelect ? (
        <RowCheckbox
          checked={selected}
          onCheckedChange={() => onToggleSelect(task.id)}
          ariaLabel={`Select ${task.title}`}
        />
      ) : null}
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
