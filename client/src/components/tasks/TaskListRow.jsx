import { TaskListCell } from "@/components/tasks/TaskListCell";
import { TASK_BOARD_DRAG_TYPE } from "@/constants/tasks/taskBoard";
import { useTaskDrawerPath } from "@/hooks/tasks/useTaskDrawerPath";
import { RowCheckbox } from "@/components/shared/RowCheckbox";
import { RowEditButton } from "@/components/shared/RowEditButton";
import { DataTableRow } from "@/components/shared/DataTableRow";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { cn } from "@/lib/utils";

/** A task row with the columns this person chose; it can be dragged onto another group. */
export function TaskListRow(props) {
  const { task, columns, gridStyle, canEdit, selectable, selected, onToggleSelect, onEdit, draggable = false, isMoving = false } = props;
  const drawerPath = useTaskDrawerPath();

  return (
    <div
      draggable={draggable && !isMoving}
      aria-busy={isMoving}
      onDragStart={(event) => event.dataTransfer.setData(TASK_BOARD_DRAG_TYPE, task.id)}
      className={cn(draggable && "cursor-grab active:cursor-grabbing", isMoving && "opacity-60")}
    >
      <DataTableRow to={drawerPath(task.key)} className="px-4 py-3 sm:px-5">
        <div className="grid items-center gap-4" style={gridStyle}>
          {selectable && onToggleSelect ? (
            <RowCheckbox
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
            {!isMoving && canEdit ? <RowEditButton label="Edit task" onClick={() => onEdit(task)} /> : null}
          </div>
        </div>
      </DataTableRow>
    </div>
  );
}
