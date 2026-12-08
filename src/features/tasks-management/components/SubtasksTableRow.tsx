
import { SUBTASKS_ROW_GRID_CLASS } from "@/features/tasks-management/constants/subtasksDirectory";
import type { SubtasksTableRowProps } from "@/features/tasks-management/types/components";
import { formatTaskEta } from "@/features/tasks-management/utils/taskDisplayUtils";
import { DirectoryTableRow } from "@/shared/components/DirectoryTableRow";
import { cn } from "@/shared/lib/utils";
import { TaskPriorityBadge } from "@/features/tasks-management/components/TaskPriorityBadge";
import { TaskStatusBadge } from "@/features/tasks-management/components/TaskStatusBadge";
import { formatAssigneeLabel } from "@/features/tasks-management/utils/taskAssigneeListUtils";
import { DirectoryRowEditButton } from "@/shared/components/DirectoryRowEditButton";

export function SubtasksTableRow({
  subtask,
  canEdit,
  onEdit,
  detailPath,
}: SubtasksTableRowProps) {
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
          <DirectoryRowEditButton label="Edit subtask" onClick={() => onEdit(subtask)} />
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
      <DirectoryTableRow to={detailPath} className={rowClassName}>
        {cells}
      </DirectoryTableRow>
    );
  }

  return <div className={cn(rowClassName, "hover:bg-muted/40")}>{cells}</div>;
}
