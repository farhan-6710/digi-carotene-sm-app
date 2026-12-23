import { DataTableRow } from "@/components/shared/DataTableRow";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { RowCheckbox } from "@/components/shared/RowCheckbox";
import { TaskCell } from "@/components/tasks/TaskCell";
import { TaskPhoneCard } from "@/components/tasks/TaskPhoneCard";
import { TaskQuickMenu } from "@/components/tasks/TaskQuickMenu";
import { TASK_BOARD_DRAG_TYPE } from "@/constants/tasks/taskBoard";
import { useTaskDrawerPath } from "@/hooks/tasks/useTaskDrawerPath";
import { cn } from "@/lib/utils";

// One task in a list: a row with the chosen columns, on a phone a small card. It can be dragged onto another group.
// showProject: write the project under the title. changes: what useTaskChanges returns
export function TaskRow({ task, columns, gridStyle, showProject, isSelected, onToggle, isDraggable, changes, onEdit }) {
  const drawerPath = useTaskDrawerPath();
  const isMoving = changes.savingId === task.id;
  const project = showProject ? (task.projects?.project_name ?? "No project") : null;

  const checkbox = onToggle ? (
    <RowCheckbox checked={isSelected} onCheckedChange={() => onToggle(task.id)} ariaLabel={`Select ${task.title}`} />
  ) : null;
  const menu = isMoving ? (
    <span role="status" aria-label="Saving"><LoadingSpinner size="sm" /></span>
  ) : (
    <TaskQuickMenu task={task} changes={changes} onEdit={onEdit} />
  );

  return (
    <div
      draggable={isDraggable && !isMoving}
      aria-busy={isMoving}
      onDragStart={(event) => event.dataTransfer.setData(TASK_BOARD_DRAG_TYPE, task.id)}
      className={cn(isDraggable && "md:cursor-grab md:active:cursor-grabbing", isMoving && "opacity-60")}
    >
      <DataTableRow to={drawerPath(task.key)} className="px-4 py-2.5 sm:px-5">
        <TaskPhoneCard task={task} project={project} checkbox={checkbox} menu={menu} />
        <div className="hidden w-full items-center gap-4 text-sm md:grid" style={gridStyle}>
          {checkbox}
          {columns.map((column) => (
            <div key={column} className="min-w-0">
              <TaskCell task={task} column={column} detail={columns.includes("project") ? null : project} />
            </div>
          ))}
          <div className="flex justify-end">{menu}</div>
        </div>
      </DataTableRow>
    </div>
  );
}
