import type { TaskDueTextProps } from "@/features/tasks-management/types/taskList";
import { isTaskOverdue } from "@/features/tasks-management/utils/rescheduleUtils";
import { formatTaskEtaShort } from "@/features/tasks-management/utils/taskDisplayUtils";
import { cn } from "@/shared/lib/utils";

/** Short due date ("Dec 10 · 5:00 PM"); red when the task is overdue. */
export function TaskDueText({ task, className }: TaskDueTextProps) {
  const overdue = isTaskOverdue(task, new Date());
  return (
    <span className={cn("truncate text-sm", overdue ? "font-medium text-destructive" : "text-muted-foreground", className)}>
      {task.eta_date ? formatTaskEtaShort(task.eta_date, task.eta_time) : "No date"}
    </span>
  );
}
