import { SUBTASKS_ROW_GRID_CLASS } from "@/constants/tasks/subtasksDirectory";
import { formatTaskEta } from "@/utils/tasks/taskDisplayUtils";
import { DataTableRow } from "@/components/shared/DataTableRow";
import { cn } from "@/lib/utils";
import { TaskPriorityBadge } from "@/components/tasks/TaskPriorityBadge";
import { TaskStatusBadge } from "@/components/tasks/TaskStatusBadge";
import { formatAssigneeLabel } from "@/utils/tasks/taskAssigneeListUtils";
import { RowEditButton } from "@/components/shared/RowEditButton";

export function SubtasksTableRow({
  subtask,
  canEdit,
  onEdit,
  detailPath,
}) {
  const raiserLabel =
    subtask.created_by?.member_name ??
    subtask.created_by_client?.client_name ??
    "—";
  const assigneeLabel = formatAssigneeLabel(subtask.assignees, {
    member: subtask.assigned_to,
    client: subtask.assigned_to_client,
  });

  const cells = (
    <>
      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground">{subtask.title}</p>
      </div>

      <div className="min-w-0">
        <p className="truncate text-sm text-muted-foreground">{raiserLabel}</p>
      </div>

      <div className="min-w-0">
        <p className="truncate text-sm text-muted-foreground">{assigneeLabel}</p>
      </div>

      <div>
        <TaskPriorityBadge priority={subtask.priority} className="w-fit" />
      </div>

      <div className="min-w-0">
        <p className="text-sm text-muted-foreground sm:truncate">
          {formatTaskEta(subtask.eta_date, subtask.eta_time)}
        </p>
      </div>

      <div>
        <TaskStatusBadge status={subtask.status} className="w-fit" />
      </div>

      <div className="flex justify-end">
        {canEdit ? (
          <RowEditButton label="Edit subtask" onClick={() => onEdit(subtask)} />
        ) : null}
      </div>
    </>
  );

  const rowClassName = cn(
    "grid grid-cols-1 items-start gap-3 px-4 py-3 sm:px-5 sm:items-center sm:gap-4",
    SUBTASKS_ROW_GRID_CLASS,
  );

  if (detailPath) {
    return (
      <DataTableRow to={detailPath} className={rowClassName}>
        {cells}
      </DataTableRow>
    );
  }

  return <div className={cn(rowClassName, "hover:bg-muted/40")}>{cells}</div>;
}
