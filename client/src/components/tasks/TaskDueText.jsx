import { isTaskOverdue } from "@/utils/tasks/rescheduleUtils";
import { formatTaskEtaShort } from "@/utils/tasks/taskDisplayUtils";
import { cn } from "@/lib/utils";

/** Short due date ("Dec 10 · 5:00 PM"); red when the task is overdue. */
export function TaskDueText({ task, className }) {
  const overdue = isTaskOverdue(task, new Date());
  return (
    <span className={cn("truncate text-sm", overdue ? "font-medium text-destructive" : "text-muted-foreground", className)}>
      {task.eta_date ? formatTaskEtaShort(task.eta_date, task.eta_time) : "No date"}
    </span>
  );
}
