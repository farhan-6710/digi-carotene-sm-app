import { TaskListCell } from "@/features/tasks-management/components/TaskListCell";
import { TASK_BOARD_DRAG_TYPE } from "@/features/tasks-management/constants/taskBoard";
import { useTaskDrawerPath } from "@/features/tasks-management/hooks/useTaskDrawerPath";
import type { TaskListRowProps } from "@/features/tasks-management/types/taskList";
import { DirectoryBulkCheckbox } from "@/shared/components/DirectoryBulkCheckbox";
import { DirectoryRowEditButton } from "@/shared/components/DirectoryRowEditButton";
import { DirectoryTableRow } from "@/shared/components/DirectoryTableRow";
import { LoadingSpinner } from "@/shared/components/LoadingSpinner";
import { cn } from "@/shared/lib/utils";

/** A task row with the columns this person chose; it can be dragged onto another group. */
export function TaskListRow(props: TaskListRowProps) {
  const { task, columns, gridStyle, canEdit, selectable, selected, onToggleSelect, onEdit, draggable = false, isMoving = false } = props;
  const drawerPath = useTaskDrawerPath();

  return (
    <div
      draggable={draggable && !isMoving}
      aria-busy={isMoving}
      onDragStart={(event) => event.dataTransfer.setData(TASK_BOARD_DRAG_TYPE, task.id)}
      className={cn(draggable && "cursor-grab active:cursor-grabbing", isMoving && "opacity-60")}
    >
      <DirectoryTableRow to={drawerPath(task.key)} className="px-4 py-3 sm:px-5">
        <div className="grid items-center gap-4" style={gridStyle}>
          {selectable && onToggleSelect ? (
            <DirectoryBulkCheckbox
              checked={selected}
              onCheckedChange={() => onToggleSelect(task.id)}
              ariaLabel={`Select ${task.title}`}
            />
          ) : null}
          {columns.map((column) => (
            <div key={column} className="min-w-0">
              <TaskListCell task={task} column={column} />
            </div>
          ))}
          <div className="flex justify-end">
            {isMoving ? <span role="status" aria-label="Moving"><LoadingSpinner size="sm" /></span> : null}
            {!isMoving && canEdit ? <DirectoryRowEditButton label="Edit task" onClick={() => onEdit(task)} /> : null}
          </div>
        </div>
      </DirectoryTableRow>
    </div>
  );
}
