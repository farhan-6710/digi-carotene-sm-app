import { ChevronDown } from "lucide-react";

import { MyTaskRow } from "@/features/tasks-management/components/MyTaskRow";
import { MOVE_TARGETS, TASK_DRAG_TYPE } from "@/features/tasks-management/constants/myTasks";
import type { MyTaskSectionProps } from "@/features/tasks-management/types/myTasks";
import { cn } from "@/shared/lib/utils";

/** One collapsible card per section, open by default; Today, Tomorrow and Later also take dropped rows. */
export function MyTaskSectionList({ section, onMove, onDropTask, movingId = null }: MyTaskSectionProps) {
  const isOverdue = section.id === "overdue";
  const dropTarget = MOVE_TARGETS.find((target) => target.id === section.id);
  const isMovable = section.id !== "waiting" && section.id !== "review";
  const isEmpty = section.tasks.length === 0;

  return (
    <details
      open
      className="group overflow-hidden rounded-xl border border-border bg-card shadow-xs"
      onDragOver={(event) => {
        if (dropTarget && event.dataTransfer.types.includes(TASK_DRAG_TYPE)) event.preventDefault();
      }}
      onDrop={(event) => {
        if (dropTarget) onDropTask(event.dataTransfer.getData(TASK_DRAG_TYPE), dropTarget.id);
      }}
    >
      <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-2.5 select-none sm:px-5 [&::-webkit-details-marker]:hidden">
        <ChevronDown className="size-4 text-muted-foreground transition-transform group-not-open:-rotate-90" aria-hidden="true" />
        <h2 className={cn("text-sm font-semibold text-foreground", isOverdue && "text-destructive")}>{section.label}</h2>
        <span
          className={cn(
            "rounded-full px-2 py-0.5 text-xs font-medium tabular-nums",
            isOverdue ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground",
          )}
        >
          {section.tasks.length}
        </span>
      </summary>
      {isEmpty ? (
        <p className="border-t border-border px-4 py-3 text-xs text-muted-foreground sm:px-5">
          Nothing here. Drag a task here, or use its calendar menu, to move it.
        </p>
      ) : (
        <ul className="divide-y divide-border/60 border-t border-border">
          {section.tasks.map((task) => (
            <MyTaskRow key={task.id} task={task} onMove={isMovable ? onMove : undefined} isMoving={task.id === movingId} />
          ))}
        </ul>
      )}
    </details>
  );
}
