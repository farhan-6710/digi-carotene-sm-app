import { MyTaskRow } from "@/features/tasks-management/components/MyTaskRow";
import { MOVE_TARGETS, TASK_DRAG_TYPE } from "@/features/tasks-management/constants/myTasks";
import type { MyTaskSectionProps } from "@/features/tasks-management/types/myTasks";
import { cn } from "@/shared/lib/utils";

/** One collapsible group, open by default. */
export function MyTaskSectionList({ section, onMove, onDropTask }: MyTaskSectionProps) {
  const isOverdue = section.id === "overdue";
  const dropTarget = MOVE_TARGETS.find((target) => target.id === section.id);
  const isMovable = section.id !== "waiting" && section.id !== "review";

  return (
    <details
      open
      className="rounded-xl border border-border bg-card"
      onDragOver={(event) => {
        if (dropTarget && event.dataTransfer.types.includes(TASK_DRAG_TYPE)) event.preventDefault();
      }}
      onDrop={(event) => {
        if (dropTarget) onDropTask(event.dataTransfer.getData(TASK_DRAG_TYPE), dropTarget.id);
      }}
    >
      <summary className={cn("cursor-pointer px-4 py-3 text-sm font-semibold", isOverdue && "text-destructive")}>
        {section.label} ({section.tasks.length})
      </summary>
      <ul className="divide-y divide-border border-t border-border">
        {section.tasks.map((task) => (
          <MyTaskRow key={task.id} task={task} isOverdue={isOverdue} onMove={isMovable ? onMove : undefined} />
        ))}
      </ul>
    </details>
  );
}
